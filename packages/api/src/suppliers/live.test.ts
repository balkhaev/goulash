import { expect, test } from "bun:test";

import { listSuppliers } from "./catalog";
import { createLiveSupplierSearch } from "./live";
import { fieldNames, type SupplierFilters, sourceUrl } from "./model";

const filters: SupplierFilters = { category: "flour", region: "moscow" };
const config = { folderId: "test", modelKey: "test", searchKey: "test" };

const newDocument = {
	Description: "Мука хлебопекарная, мешок 25 кг",
	DocumentTitle: "Тестовый поставщик",
	FullUrl: "https://example.com/flour",
};

function results(docs = [newDocument]) {
	const rawData = Buffer.from(JSON.stringify({ docs })).toString("base64");
	return Response.json({ rawData });
}

test("all category and delivery-region pairs have comparable suppliers", () => {
	const categories = ["flour", "yeast", "fillings"] as const;
	const regions = ["moscow", "oblast"] as const;
	for (const category of categories) {
		for (const region of regions) {
			const suppliers = listSuppliers({ category, region });
			expect(suppliers.length).toBeGreaterThanOrEqual(10);
			const quotes = suppliers.filter(({ packQuote }) => packQuote);
			expect(quotes.length).toBeGreaterThanOrEqual(3);
			for (const { facts, packQuote } of quotes) {
				expect(facts.price?.value).toContain("₽ за");
				expect(packQuote?.kilograms).toBeGreaterThan(0);
				expect(packQuote?.rubles).toBeGreaterThan(0);
			}
			expect(
				suppliers.filter(({ facts }) => facts.price && facts.availability)
					.length
			).toBeGreaterThanOrEqual(4);
			expect(new Set(suppliers.map(({ id }) => id)).size).toBe(
				suppliers.length
			);
			expect(
				suppliers.every(
					({ facts, region: offerRegion, status }) =>
						status === "verified" &&
						offerRegion === region &&
						Boolean(facts.assortment && facts.contact && facts.delivery) &&
						Object.values(facts).every(
							(fact) =>
								fact.value.trim() && sourceUrl.safeParse(fact.url).success
						)
				)
			).toBe(true);
		}
	}
});

test("keeps the storefront price separate from local warehouse availability", () => {
	const yeast = listSuppliers({ category: "yeast", region: "moscow" });
	const gross = yeast.find(({ id }) => id === "grossfood.ru");
	expect(gross?.facts.availability?.value).toContain("Для Москвы под заказ");
	expect(gross?.facts.price).toBeUndefined();

	const fillings = listSuppliers({ category: "fillings", region: "oblast" });
	const confiture = fillings.find(({ id }) => id === "opt.med-konfitur.ru");
	expect(confiture?.facts.price?.value).toContain("4 784 ₽ за 13 кг");
	expect(confiture?.facts.availability?.value).toContain("В наличии");
	expect(confiture?.facts.availability?.url).toBe(confiture?.facts.price?.url);
});

test("one request serves concurrent searches and caches only evidence-backed fields", async () => {
	let searchCalls = 0;
	let modelCalls = 0;
	const request: typeof fetch = Object.assign(
		(input: string | URL | Request) => {
			if (String(input).includes("searchapi")) {
				searchCalls += 1;
				return Promise.resolve(
					results([
						{ ...newDocument, FullUrl: "https://www.green-m.ru/catalog" },
						newDocument,
						{ ...newDocument, FullUrl: "https://www.example.com/contact" },
					])
				);
			}
			modelCalls += 1;
			const lead = {
				...Object.fromEntries(fieldNames.map((field) => [field, null])),
				assortment: "Мука хлебопекарная",
				index: 0,
				minimum: "мешок 25 кг",
				name: "Тестовый поставщик",
				packaging: "мешок 25 кг",
				price: "99 ₽/кг",
			};
			return Promise.resolve(
				Response.json({
					choices: [
						{ message: { content: JSON.stringify({ suppliers: [lead] }) } },
					],
				})
			);
		},
		{ preconnect: fetch.preconnect }
	);
	const findMore = createLiveSupplierSearch(config, { request });
	const first = findMore(filters);
	expect(findMore(filters)).toBe(first);
	const result = await first;
	expect(result.status).toBe("complete");
	expect(result.suppliers).toHaveLength(1);
	expect(result.suppliers[0]?.facts.packaging?.value).toBe("мешок 25 кг");
	expect(result.suppliers[0]?.facts.price).toBeUndefined();
	expect(result.suppliers[0]?.facts.minimum).toBeUndefined();
	expect(await findMore(filters)).toEqual(result);
	expect(searchCalls).toBe(1);
	expect(modelCalls).toBe(1);
});

test("keeps local delivery minimums separate from packaging and free shipping", () => {
	const moscow = listSuppliers({ category: "fillings", region: "moscow" });
	const oblast = listSuppliers({ category: "fillings", region: "oblast" });
	const confitureId = "opt.med-konfitur.ru";
	const moscowOffer = moscow.find(({ id }) => id === confitureId);
	const oblastOffer = oblast.find(({ id }) => id === confitureId);
	expect(moscowOffer?.facts.minimum?.value).toContain("15 000 ₽");
	expect(moscowOffer?.facts.minimum?.value).not.toContain("25 000 ₽");
	expect(oblastOffer?.facts.minimum?.value).toContain("25 000 ₽");
	expect(oblastOffer?.facts.packaging?.value).toBe("Ведро 13 кг");
	const prodservice = oblast.find(({ id }) => id === "prodservice.shop");
	expect(prodservice?.facts.delivery?.value).toContain("Бесплатно от 10 000 ₽");
	expect(prodservice?.facts.minimum?.value).toContain("от любой суммы");
});

test("Overpass returns only relevant active leads without invented terms", async () => {
	const request: typeof fetch = Object.assign(
		(input: string | URL | Request) => {
			const url = new URL(String(input));
			const query = url.searchParams.get("data") ?? "";
			expect(query).toContain("3600102269");
			expect(query).toContain("flour_mill");
			expect(query).not.toContain('nwr["shop"="wholesale"](area.region)');
			return Promise.resolve(
				Response.json({
					elements: [
						{
							id: 1,
							tags: {
								name: "METRO",
								shop: "wholesale",
								wholesale: "food",
							},
							type: "node",
						},
						{
							id: 2,
							tags: {
								"addr:city": "Москва",
								"contact:phone": "+7 000 000-00-00",
								name: "Мука для пекарен",
								product: "пшеничная мука",
								shop: "wholesale",
								website: "https://example.com",
							},
							type: "node",
						},
						{
							id: 3,
							tags: {
								name: "ООО «Зеленая мельница»",
								product: "мука",
							},
							type: "way",
						},
						{
							id: 4,
							tags: {
								"disused:industrial": "flour_mill",
								name: "Закрытая мельница",
								product: "мука",
							},
							type: "way",
						},
						{
							id: 5,
							tags: {
								name: "Хлебная продукция",
								product: "хлеб",
								shop: "wholesale",
							},
							type: "node",
						},
						{
							id: 6,
							tags: {
								name: "Офис поставщика муки",
								product: "мука",
								website: "https://www.example.com",
							},
							type: "node",
						},
					],
				})
			);
		},
		{ preconnect: fetch.preconnect }
	);
	const findMore = createLiveSupplierSearch({}, { request });
	const result = await findMore(filters);
	expect(result).toMatchObject({
		source: "osm",
		status: "complete",
		suppliers: [
			{
				id: "osm-node-2",
				region: "moscow",
				source: "osm",
				status: "lead",
				url: "https://www.openstreetmap.org/node/2",
			},
		],
	});
	expect(result.suppliers[0]?.facts.assortment?.value).toBe("пшеничная мука");
	expect(result.suppliers[0]?.facts.delivery).toBeUndefined();
	expect(result.suppliers[0]?.facts.price).toBeUndefined();
});

test("distinguishes an empty map search from a dated fallback with a matching product", async () => {
	const request: typeof fetch = Object.assign(
		(input: string | URL | Request) => {
			const query = new URL(String(input)).searchParams.get("data") ?? "";
			expect(query).toContain("дрожж");
			expect(query).not.toContain("flour_mill");
			return Promise.resolve(
				query.includes("3600051490")
					? Response.json({ elements: [], remark: "runtime error: timeout" })
					: Response.json({ elements: [] })
			);
		},
		{ preconnect: fetch.preconnect }
	);
	const findMore = createLiveSupplierSearch({}, { request });
	expect(await findMore({ category: "yeast", region: "moscow" })).toMatchObject(
		{
			mapScope: "region",
			source: "osm",
			status: "complete",
			suppliers: [],
		}
	);
	expect(await findMore({ category: "yeast", region: "oblast" })).toMatchObject(
		{
			mapScope: "snapshot",
			source: "osm",
			status: "complete",
			suppliers: [
				{
					checkedAt: "2026-12-01",
					facts: {
						address: { value: "Торгово-Промышленная улица, 5" },
						assortment: {
							url: "https://online.metro-cc.ru/products/drozhzhi-suhie-saf-instant-500g",
						},
					},
					region: "oblast",
					status: "lead",
				},
			],
		}
	);
});

test("a model outage preserves links and the cooldown caps repeat requests", async () => {
	const request: typeof fetch = Object.assign(
		(input: string | URL | Request) =>
			Promise.resolve(
				String(input).includes("searchapi")
					? results()
					: new Response(null, { status: 503 })
			),
		{ preconnect: fetch.preconnect }
	);
	let time = 0;
	const findMore = createLiveSupplierSearch(config, {
		now: () => time,
		request,
	});
	for (let count = 0; count < 18; count += 1) {
		// biome-ignore lint/performance/noAwaitInLoops: each simulated request must settle before advancing its clock.
		const result = await findMore(filters);
		expect(result).toMatchObject({
			links: [{ url: newDocument.FullUrl }],
			status: "links",
		});
		time += 5 * 60 * 1000;
	}
	expect(await findMore(filters)).toMatchObject({ status: "limited" });
});
