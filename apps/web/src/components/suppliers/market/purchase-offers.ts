import { listSuppliers } from "@goulash/api/suppliers/catalog";
import {
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";

import { type PurchaseOffer, purchaseOfferKey } from "./delivery-model";

export function listPurchaseOffers(
	region: SupplierFilters["region"]
): PurchaseOffer[] {
	return supplierFilters.shape.category.options.flatMap((category) =>
		listSuppliers({ category, region }).flatMap((supplier) => {
			const { packQuote } = supplier;
			return packQuote
				? [
						{
							category,
							key: purchaseOfferKey(category, supplier),
							supplier: { ...supplier, packQuote },
						},
					]
				: [];
		})
	);
}
