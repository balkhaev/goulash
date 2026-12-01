import type {
	Supplier,
	SupplierDeliveryPolicy,
	SupplierFilters,
	SupplierPackQuote,
} from "@goulash/api/suppliers/model";

import {
	type ForecastScenario,
	packOrder,
	parseQuantity,
} from "../forecast-model";

type Category = SupplierFilters["category"];

export interface PurchaseOffer {
	category: Category;
	key: string;
	supplier: Supplier & { packQuote: SupplierPackQuote };
}

export const deliveryFeeLimit = 10_000_000;

export interface DeliverySettings {
	fee: string;
	routeConfirmed: boolean;
}

export const emptyDeliverySettings: DeliverySettings = {
	fee: "",
	routeConfirmed: false,
};

export interface DeliveryQuote {
	deliveryRubles: number | null;
	policy?: SupplierDeliveryPolicy;
	routeConfirmed: boolean;
}

export function deliveryQuote(
	settings: DeliverySettings,
	policy?: SupplierDeliveryPolicy
): DeliveryQuote {
	return {
		deliveryRubles: parseQuantity(settings.fee, deliveryFeeLimit),
		policy,
		routeConfirmed: settings.routeConfirmed,
	};
}

export function estimateForecastDelivery(
	scenario: ForecastScenario,
	pricing?: { delivery?: DeliveryQuote; quote: SupplierPackQuote }
) {
	if (!(pricing?.delivery && scenario.needKg > 0)) {
		return;
	}
	return estimateDelivery({
		...pricing.delivery,
		needKg: scenario.needKg,
		quote: pricing.quote,
	});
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
	const selectedDelivery =
		freeRouteAvailable && routeConfirmed ? 0 : deliveryRubles;
	const appliedDelivery = minimumMet ? selectedDelivery : null;
	const total =
		typeof appliedDelivery === "number"
			? Math.round((order.cost + appliedDelivery) * 100) / 100
			: null;

	return {
		...order,
		delivery: appliedDelivery,
		freeRouteAvailable,
		minimumMet,
		total,
	};
}
