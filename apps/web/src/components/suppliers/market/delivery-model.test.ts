import assert from "node:assert/strict";
import { test } from "node:test";

import { estimateDelivery } from "./delivery-model";

const flour = { kilograms: 10, label: "Мука", rubles: 855.2 };
const yeast = { kilograms: 0.5, label: "Дрожжи", rubles: 290 };

test("adds an entered tariff to the cost of the rounded package quantity", () => {
	const order = estimateDelivery({
		deliveryRubles: 500.1,
		needKg: 41,
		quote: flour,
		routeConfirmed: false,
	});
	assert.equal(order.packages, 5);
	assert.equal(order.orderKg, 50);
	assert.equal(order.total, 4776.1);
});

test("withholds the delivered total below the supplier minimum or without a tariff", () => {
	const minimum = estimateDelivery({
		deliveryRubles: 500,
		needKg: 75,
		policy: { minimumKilograms: 100 },
		quote: { ...flour, kilograms: 25 },
		routeConfirmed: false,
	});
	assert.equal(minimum.minimumMet, false);
	assert.equal(minimum.total, null);
	const unknown = estimateDelivery({
		deliveryRubles: null,
		needKg: 76,
		policy: { minimumKilograms: 100 },
		quote: { ...flour, kilograms: 25 },
		routeConfirmed: false,
	});
	assert.equal(unknown.minimumMet, true);
	assert.equal(unknown.total, null);
});

test("applies a published free-delivery threshold only on the confirmed route", () => {
	const quote = {
		deliveryRubles: null,
		needKg: 17.01,
		policy: { freeRouteFromRubles: 10_000 },
		quote: yeast,
	};
	assert.equal(
		estimateDelivery({ ...quote, routeConfirmed: false }).total,
		null
	);
	assert.equal(
		estimateDelivery({ ...quote, routeConfirmed: true }).total,
		10_150
	);
	assert.equal(
		estimateDelivery({ ...quote, needKg: 17, routeConfirmed: true }).total,
		null
	);
});
