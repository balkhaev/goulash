import { z } from "zod";

import { listSuppliers } from "./catalog";
import {
	type Supplier,
	type SupplierFilters,
	sourceUrl,
	supplierDomain,
} from "./model";

const endpoint = "https://maps.mail.ru/osm/tools/overpass/api/interpreter";
const userAgent =
	"Goulash-Supplier-Directory/1.0 (+https://goulash.balkhaev.com)";
const regions = { moscow: 3_600_102_269, oblast: 3_600_051_490 };

const productWords = {
	fillings: /начинк|конфитюр|кондитерск.{0,8}ингредиент|bakery ingredients/iu,
	flour: /мукомол|мелькомбин|хлебопродукт|\bflour\b|мука|муки/iu,
	yeast: /дрожж|lesaffre|лесаффр|саф-нева|\byeast\b/iu,
};
const foodWholesale = /^(food|supermarket|groceries)$/iu;
const namedFoodWholesaler =
	/^(metro( cash & carry)?|selgros( cash & carry)?)$/iu;
const businessSuffix = /[\s\p{P}]+/gu;

const elementSchema = z.object({
	id: z.number().int().positive(),
	tags: z.record(z.string(), z.string()).optional(),
	type: z.enum(["node", "way", "relation"]),
});

const responseSchema = z.object({
	elements: z.array(elementSchema),
	remark: z.string().optional(),
});

type OsmElement = z.infer<typeof elementSchema>;
type Tags = NonNullable<OsmElement["tags"]>;

// Selected OpenStreetMap objects checked on 2026-12-01, © OpenStreetMap contributors (ODbL).
const referenceLocations: Record<SupplierFilters["region"], OsmElement[]> = {
	moscow: [
		{
			id: 22_882_470,
			tags: {
				"addr:city": "Москва",
				"addr:housenumber": "165Б",
				"addr:street": "Дмитровское шоссе",
				"contact:phone": "+7 495 5021004",
				"contact:website": "https://online.metro-cc.ru",
				name: "METRO",
				shop: "wholesale",
			},
			type: "way",
		},
	],
	oblast: [
		{
			id: 89_279_705,
			tags: {
				"addr:city": "Чёрная Грязь",
				"addr:housenumber": "5",
				"addr:street": "Торгово-Промышленная улица",
				"contact:phone": "+7 495 9261900",
				"contact:website": "https://online.metro-cc.ru",
				name: "METRO",
				shop: "wholesale",
			},
			type: "way",
		},
		{
			id: 89_147_370,
			tags: {
				"addr:housenumber": "вл3 с1",
				"addr:street": "Автомобильный проезд",
				"contact:phone": "+7 495 2800793",
				"contact:website": "https://www.selgros.ru/",
				name: "Зельгрос",
				shop: "wholesale",
				wholesale: "supermarket",
			},
			type: "way",
		},
	],
};

function queryFor(region: SupplierFilters["region"]) {
	const search = [
		'nwr["shop"="wholesale"](area.region);',
		'nwr["man_made"="works"]["name"~"мукомол|мелькомбин|хлебопродукт|дрожж|ингредиент|начинк",i](area.region);',
		'nwr["industrial"="flour_mill"]["name"](area.region);',
	].join("");
	return `[out:json][timeout:7];area(${regions[region]})->.region;(${search});out tags 100;`;
}

function normalizeName(value: string) {
	return value.toLowerCase().replace(businessSuffix, "");
}

function order(
	tags: Tags,
	name: string,
	category: SupplierFilters["category"]
) {
	const description = [name, tags.description, tags.product, tags.wholesale]
		.filter(Boolean)
		.join(" ");
	if (
		productWords[category].test(description) ||
		(category === "flour" && tags.industrial === "flour_mill")
	) {
		return 2;
	}
	if (
		tags.shop === "wholesale" &&
		(foodWholesale.test(tags.wholesale ?? "") ||
			namedFoodWholesaler.test(tags.brand ?? name))
	) {
		return 1;
	}
	return 0;
}

function readWebsite(tags: Tags) {
	const parsed = sourceUrl.safeParse(tags["contact:website"] ?? tags.website);
	return parsed.success ? parsed.data : undefined;
}

function toSupplier(
	element: z.infer<typeof elementSchema>,
	tags: Tags,
	name: string,
	website: string | undefined,
	checkedAt: string,
	grade: number
): Supplier {
	const url = `https://www.openstreetmap.org/${element.type}/${element.id}`;
	const facts: Supplier["facts"] = {};
	const data = {
		address: [
			tags["addr:street"] ?? tags["addr:place"],
			tags["addr:housenumber"],
		]
			.filter(Boolean)
			.join(", "),
		assortment: grade === 1 ? "Оптовый продуктовый магазин" : tags.product,
		city: tags["addr:city"] ?? tags["addr:town"] ?? tags["addr:village"],
		contact: [
			tags["contact:phone"] ?? tags.phone,
			tags["contact:email"] ?? tags.email,
		]
			.filter(Boolean)
			.join(" · "),
	};
	for (const [field, value] of Object.entries(data) as [
		keyof typeof data,
		string | undefined,
	][]) {
		if (value?.trim()) {
			facts[field] = { url, value: value.trim().slice(0, 240) };
		}
	}
	if (website) {
		facts.website = { url: website, value: supplierDomain(website) };
	}
	return {
		checkedAt,
		facts,
		id: `osm-${element.type}-${element.id}`,
		name,
		source: "osm",
		status: "lead",
		url,
	};
}

async function fetchElements(query: string, request: typeof fetch) {
	const url = new URL(endpoint);
	url.searchParams.set("data", query);
	const result = await request(url, {
		headers: { Accept: "application/json", "User-Agent": userAgent },
		signal: AbortSignal.timeout(9000),
	});
	if (!result.ok) {
		const error = new Error("Overpass API request failed");
		error.name = `OverpassHTTP${result.status}`;
		throw error;
	}

	const { elements, remark } = responseSchema.parse(await result.json());
	if (remark) {
		throw new Error("Overpass returned an incomplete response");
	}

	return elements;
}

async function loadRegion(
	region: SupplierFilters["region"],
	request: typeof fetch
) {
	const snapshot = {
		elements: referenceLocations[region],
		mapScope: "snapshot" as const,
	};
	try {
		return {
			elements: await fetchElements(queryFor(region), request),
			mapScope: "region" as const,
		};
	} catch (error) {
		if (error instanceof Error && error.name === "OverpassHTTP429") {
			return snapshot;
		}
	}

	const ids = snapshot.elements.map(({ id }) => id).join(",");
	const query = `[out:json][timeout:5];way(id:${ids});out tags;`;
	try {
		return {
			elements: await fetchElements(query, request),
			mapScope: "reference" as const,
		};
	} catch {
		return snapshot;
	}
}

export async function searchOsmSuppliers(
	filters: SupplierFilters,
	request: typeof fetch
) {
	const { elements, mapScope } = await loadRegion(filters.region, request);
	const checkedAt =
		mapScope === "snapshot"
			? "2026-12-01"
			: new Date().toISOString().slice(0, 10);
	const known = listSuppliers(filters);
	const domains = new Set(known.map((entry) => entry.id));
	const names = new Set(known.map((entry) => normalizeName(entry.name)));

	const candidates = elements.flatMap((element) => {
		const { tags } = element;
		const name = (tags?.["name:ru"] ?? tags?.name)?.trim().slice(0, 160);
		if (!(tags && name)) {
			return [];
		}
		const grade = order(tags, name, filters.category);
		if (grade === 0) {
			return [];
		}
		const website = readWebsite(tags);
		const supplier = toSupplier(element, tags, name, website, checkedAt, grade);
		return [{ grade, supplier, website }];
	});

	candidates.sort(
		(a, b) =>
			b.grade - a.grade ||
			Object.keys(b.supplier.facts).length -
				Object.keys(a.supplier.facts).length
	);

	const suppliers: Supplier[] = [];
	for (const { supplier, website } of candidates) {
		const name = normalizeName(supplier.name);
		const domain = website && supplierDomain(website);
		if (names.has(name) || (domain && domains.has(domain))) {
			continue;
		}
		names.add(name);
		if (domain) {
			domains.add(domain);
		}
		suppliers.push(supplier);
		if (suppliers.length === 8) {
			break;
		}
	}
	return { mapScope, suppliers };
}
