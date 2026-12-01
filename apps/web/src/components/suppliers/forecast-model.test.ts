import assert from "node:assert/strict";
import { test } from "node:test";

import {
	type ForecastDraft,
	forecastPurchase,
	initialForecastDraft,
	parseCustomQuote,
	parseForecastDraft,
} from "./forecast-model";

const input = {
	coverageDays: 14,
	leadDays: 5,
	reserveDays: 2,
	stock: 65,
	weeks: [78, 92, 84, 96],
};

test("uses average, minimum and maximum usage and separates a shortage before delivery", () => {
	const plans = forecastPurchase(input);
	assert.equal(plans.base.weeklyUsage, 87.5);
	assert.equal(plans.low.weeklyUsage, 78);
	assert.equal(plans.high.weeklyUsage, 96);
	assert.equal(plans.base.leadUsage, 62.5);
	assert.equal(plans.base.orderKg, 197.5);
	assert.equal(plans.base.orderByDays, 0);
	assert.ok(Math.abs(plans.high.preDeliveryShortage - 3.5714) < 0.0001);
	assert.equal(plans.high.orderKg, 219.43);
	assert.equal(plans.base.cost, null);
});

test("rounds up to complete packs without charging for an extra pack at an exact multiple", () => {
	const pack = { kilograms: 25, label: "Мука", rubles: 808 };
	const plans = forecastPurchase(input, pack);
	assert.equal(plans.base.orderKg, 200);
	assert.equal(plans.base.packages, 8);
	assert.equal(plans.base.cost, 6464);

	const smallPacks = forecastPurchase(
		{
			...input,
			coverageDays: 1,
			leadDays: 0,
			reserveDays: 0,
			stock: 0,
			weeks: [2.1, 2.1, 2.1, 2.1],
		},
		{ kilograms: 0.1, label: "Дрожжи", rubles: 21.55 }
	);
	assert.equal(smallPacks.base.packages, 3);
	assert.equal(smallPacks.base.cost, 64.65);
});

test("handles sufficient stock and weeks with no usage", () => {
	assert.equal(forecastPurchase({ ...input, stock: 500 }).base.orderKg, 0);
	const idle = forecastPurchase({
		...input,
		stock: 0,
		weeks: [0, 0, 0, 0],
	}).base;
	assert.equal(idle.orderKg, 0);
	assert.equal(idle.orderByDays, null);
	assert.equal(idle.preDeliveryShortage, 0);
});

test("accepts grouped and comma decimal inputs and rejects partial, invalid or negative quantities", () => {
	const draft: ForecastDraft = {
		...initialForecastDraft(),
		stock: "12,1",
		weeks: ["1 000,5", "90.5", "0", "120"],
	};
	assert.deepEqual(parseForecastDraft(draft)?.weeks, [1000.5, 90.5, 0, 120]);
	assert.equal(parseForecastDraft({ ...draft, coverageDays: "0" }), null);
	assert.equal(parseForecastDraft({ ...draft, stock: "-1" }), null);
	assert.equal(
		parseForecastDraft({ ...draft, weeks: ["0", "", "2", "3"] }),
		null
	);
	assert.equal(parseCustomQuote("0", "125"), undefined);
	assert.deepEqual(parseCustomQuote("0,5", "1\u202f120,90"), {
		kilograms: 0.5,
		label: "Своя цена",
		rubles: 1120.9,
	});
});
