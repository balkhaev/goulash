import type {
	Supplier,
	SupplierDeliveryPolicy,
	SupplierFilters,
	SupplierPackQuote,
} from "@goulash/api/suppliers/model";

import { packOrder } from "../forecast-model";

type Category = SupplierFilters["category"];

export interface PurchaseOffer {
	category: Category;
	key: string;
	supplier: Supplier & { packQuote: SupplierPackQuote };
}

export function purchaseOfferKey(
	category: Category,
	supplier: Pick<Supplier, "id" | "url">
) {
	return JSON.stringify([category, supplier.id, supplier.url]);
}

export function estimateDelivery({
	deliveryRubles,
	needKg,
	policy,
	quote,
	routeConfirmed,
}: {
	deliveryRubles: number | null;
	needKg: number;
	policy?: SupplierDeliveryPolicy;
	quote: SupplierPackQuote;
	routeConfirmed: boolean;
}) {
	const order = packOrder(needKg, quote);
	const { minimumKilograms, minimumRubles, freeRouteFromRubles } = policy ?? {};
	const minimumMet =
		order.orderKg >= (minimumKilograms ?? 0) &&
		order.cost >= (minimumRubles ?? 0);
	const freeRouteAvailable =
		minimumMet &&
		freeRouteFromRubles !== undefined &&
		order.cost >= freeRouteFromRubles;
	const appliedDelivery =
		freeRouteAvailable && routeConfirmed ? 0 : deliveryRubles;
	const total =
		minimumMet && appliedDelivery !== null
			? Math.round((order.cost + appliedDelivery) * 100) / 100
			: null;

	return {
		...order,
		delivery: total === null ? null : appliedDelivery,
		freeRouteAvailable,
		minimumMet,
		total,
	};
}
