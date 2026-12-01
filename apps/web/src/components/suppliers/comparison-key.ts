import type { Supplier } from "@goulash/api/suppliers/model";

export function comparisonKey(supplier: Supplier): string {
	return JSON.stringify([
		supplier.id,
		supplier.region,
		supplier.facts.assortment?.url ?? supplier.url,
	]);
}
