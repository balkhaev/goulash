import { expect, test } from "bun:test";

import { listSuppliers } from "./catalog";
import { createLiveSupplierSearch } from "./live";
import { fieldNames, type SupplierFilters } from "./model";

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
			expect(suppliers.length).toBeGreaterThanOrEqual(3);
			expect(new Set(suppliers.map(({ id }) => id)).size).toBe(
				suppliers.length
			);
			expect(
				suppliers.every(({ facts }) => Boolean(facts.contact && facts.delivery))
			).toBe(true);
		}
	}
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

test("a missing search credential leaves the catalog usable without contacting providers", async () => {
	const findMore = createLiveSupplierSearch({});
	expect(await findMore(filters)).toMatchObject({
		status: "unavailable",
		suppliers: [],
	});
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
