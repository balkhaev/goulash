import { z } from "zod";

export const categories = {
	fillings: { label: "Начинки", search: "термостабильные начинки для выпечки" },
	flour: { label: "Мука", search: "хлебопекарная мука" },
	yeast: { label: "Дрожжи", search: "хлебопекарные дрожжи" },
};

export const regions = {
	moscow: "Москва",
	oblast: "Московская область",
};

export const supplierFilters = z.object({
	category: z.enum(["flour", "yeast", "fillings"]),
	region: z.enum(["moscow", "oblast"]),
});

export type SupplierFilters = z.infer<typeof supplierFilters>;

export const fields = {
	address: "Адрес на карте",
	assortment: "Ассортимент",
	availability: "Наличие",
	city: "Город поставщика",
	contact: "Контакт для заказа",
	delivery: "Доставка",
	documents: "Документы",
	minimum: "Минимальный заказ",
	packaging: "Фасовка",
	price: "Цена из источника",
	website: "Сайт поставщика",
};

export type SupplierField = keyof typeof fields;

export const fieldNames = Object.keys(fields) as SupplierField[];

export const sourceUrl = z.url({ protocol: /^https?$/ }).refine((value) => {
	const url = new URL(value);
	return !(url.username || url.password);
});

export const sourceDocument = z.object({
	text: z.string().trim().min(1).max(20_000),
	title: z.string().trim().min(1).max(400),
	url: sourceUrl,
});

export type SourceDocument = z.infer<typeof sourceDocument>;

export interface SupplierPackQuote {
	kilograms: number;
	label: string;
	rubles: number;
}

export interface SupplierDeliveryPolicy {
	freeRouteFromRubles?: number;
	minimumKilograms?: number;
	minimumRubles?: number;
}

export interface Supplier {
	checkedAt: string;
	deliveryPolicy?: SupplierDeliveryPolicy;
	facts: Partial<Record<SupplierField, { value: string; url: string }>>;
	id: string;
	name: string;
	packQuote?: SupplierPackQuote;
	region?: SupplierFilters["region"];
	source?: "osm";
	status: "verified" | "lead";
	url: string;
}

export type SearchLink = Pick<SourceDocument, "title" | "url">;

export interface LiveSearchResult {
	links: SearchLink[];
	mapScope?: "region" | "snapshot";
	source: "osm" | "yandex";
	status: "complete" | "links" | "limited" | "error";
	suppliers: Supplier[];
}

const www = /^www\./;

export function supplierDomain(url: string) {
	return new URL(url).hostname.toLowerCase().replace(www, "");
}
