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

// Store addresses: © OpenStreetMap contributors (ODbL), cross-checked against METRO's store directory.
const referenceStores = {
	moscow: {
		address: "Дмитровское шоссе, 165Б",
		city: "Москва",
		id: 22_882_470,
	},
	oblast: {
		address: "Торгово-Промышленная улица, 5",
		city: "Чёрная Грязь",
		id: 89_279_705,
	},
};
const referenceProducts = {
	fillings: {
		url: "https://online.metro-cc.ru/products/nachinka-termostabilnaya-metro-chef-s-aromatom-klubniki-1300-g",
		value:
			"В каталоге сети: термостабильная клубничная начинка METRO Chef, 1,3 кг",
	},
	flour: {
		url: "https://online.metro-cc.ru/products/10kg-metro-chef-pshenichnaya-hlebopek-v-s",
		value: "В каталоге сети: хлебопекарная мука METRO Chef, высший сорт, 10 кг",
	},
	yeast: {
		url: "https://online.metro-cc.ru/products/drozhzhi-suhie-saf-instant-500g",
		value:
			"В каталоге сети: сухие дрожжи Saf-Instant с красной этикеткой, 500 г",
	},
};

function referenceSupplier({ category, region }: SupplierFilters): Supplier {
	const { id, address, city } = referenceStores[region];
	const url = `https://www.openstreetmap.org/way/${id}`;
	return {
		checkedAt: "2026-12-01",
		facts: {
			address: { url, value: address },
			assortment: referenceProducts[category],
			city: { url, value: city },
			contact: {
				url: "https://metro-cc.ru/for-business",
				value: "8 (800) 700-10-22, линия для бизнеса",
			},
		},
		id: `osm-way-${id}`,
		name: "METRO",
		region,
		source: "osm",
		status: "lead",
		url,
	};
}

const productWords = {
	fillings:
		/термостабил.{0,12}начинк|начинк.{0,12}термостабил|начинк.{0,12}для (выпечк|хлебопечен)|bake.stable fillings/iu,
	flour:
		/мукомол|мелькомбин|хлебопродукт|(?:^|[^\p{L}])мук[аиу](?:$|[^\p{L}])|\bflour\b/iu,
	yeast: /дрожж|lesaffre|лесаффр|саф[- ]нева|\byeast\b/iu,
};
const queryWords = {
	fillings: "термостабил|начинк|bake.stable",
	flour: "мукомол|мелькомбин|хлебопродукт|мука|муки|flour",
	yeast: "дрожж|lesaffre|лесаффр|саф.нева|yeast",
};
const legalForm = /^(?:(?:ооо|ао|пао|зао|ип)\s+)+/iu;
const businessPunctuation = /[\s\p{P}]+/gu;
const inactive = /^(abandoned|disused|demolished|proposed|construction):/u;
const inactiveValues =
	/^(abandoned|disused|demolished|proposed|construction|vacant|closed)$/u;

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

function queryFor({ category, region }: SupplierFilters) {
	const words = queryWords[category];
	const flourMills =
		category === "flour"
			? 'nwr["industrial"="flour_mill"]["name"](area.region);'
			: "";
	const search = [
		`nwr["name"]["product"~"${words}",i](area.region);`,
		`nwr["man_made"="works"][~"^(name|name:ru|description)$"~"${words}",i](area.region);`,
		`nwr["shop"="wholesale"][~"^(name|name:ru|description|wholesale)$"~"${words}",i](area.region);`,
		flourMills,
	].join("");
	return `[out:json][timeout:6];area(${regions[region]})->.region;(${search});out tags 100;`;
}

function normalizeName(value: string) {
	return value
		.toLowerCase()
		.replace(legalForm, "")
		.replaceAll("ё", "е")
		.replace(businessPunctuation, "");
}

function readWebsite(tags: Tags) {
	const parsed = sourceUrl.safeParse(tags["contact:website"] ?? tags.website);
	return parsed.success ? parsed.data : undefined;
}

function readProduct(
	tags: Tags,
	name: string,
	category: SupplierFilters["category"]
) {
	if (
		Object.keys(tags).some((key) => inactive.test(key)) ||
		[tags.shop, tags.man_made, tags.industrial].some((value) =>
			inactiveValues.test(value ?? "")
		) ||
		tags.disused === "yes" ||
		tags.abandoned === "yes"
	) {
		return;
	}
	const matches = productWords[category];
	if (tags.product && matches.test(tags.product)) {
		return { grade: 3, text: tags.product };
	}
	if (category === "flour" && tags.industrial === "flour_mill") {
		return { grade: 2, text: "Мукомольное производство по данным карты" };
	}
	if (!(tags.shop === "wholesale" || tags.man_made === "works")) {
		return;
	}
	const description = [tags.description, tags.wholesale].find(
		(value) => value && matches.test(value)
	);
	if (description) {
		return { grade: 2, text: description };
	}
	if (matches.test(name)) {
		return { grade: 1 };
	}
}

function toSupplier(
	element: OsmElement,
	tags: Tags,
	name: string,
	website: string | undefined,
	assortment: string | undefined,
	region: SupplierFilters["region"]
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
		assortment,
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
		checkedAt: new Date().toISOString().slice(0, 10),
		facts,
		id: `osm-${element.type}-${element.id}`,
		name,
		region,
		source: "osm",
		status: "lead",
		url,
	};
}

async function fetchElements(filters: SupplierFilters, request: typeof fetch) {
	const url = new URL(endpoint);
	url.searchParams.set("data", queryFor(filters));
	const result = await request(url, {
		headers: { Accept: "application/json", "User-Agent": userAgent },
		signal: AbortSignal.timeout(8000),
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

export async function searchOsmSuppliers(
	filters: SupplierFilters,
	request: typeof fetch
) {
	let elements: OsmElement[];
	try {
		elements = await fetchElements(filters, request);
	} catch {
		return {
			mapScope: "snapshot" as const,
			suppliers: [referenceSupplier(filters)],
		};
	}
	const known = listSuppliers(filters);
	const domains = new Set(known.map((entry) => entry.id));
	const names = new Set(known.map((entry) => normalizeName(entry.name)));

	const candidates = elements.flatMap((element) => {
		const { tags } = element;
		const name = (tags?.["name:ru"] ?? tags?.name)?.trim().slice(0, 160);
		if (!(tags && name)) {
			return [];
		}
		const product = readProduct(tags, name, filters.category);
		if (!product) {
			return [];
		}
		const website = readWebsite(tags);
		const supplier = toSupplier(
			element,
			tags,
			name,
			website,
			product.text,
			filters.region
		);
		return [{ grade: product.grade, supplier, website }];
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
	return { mapScope: "region" as const, suppliers };
}
