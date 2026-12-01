import type { SupplierPackQuote } from "@goulash/api/suppliers/model";

export type ScenarioId = "low" | "base" | "high";

export const scenarioSequence = ["low", "base", "high"] as const;
export const scenarioLabels: Record<ScenarioId, string> = {
	base: "Базовый",
	high: "Высокий расход",
	low: "Низкий расход",
};
export type ForecastField =
	| "stock"
	| "leadDays"
	| "coverageDays"
	| "reserveDays";

export interface ForecastDraft extends Record<ForecastField, string> {
	weeks: [string, string, string, string];
}

export interface ForecastInput {
	coverageDays: number;
	leadDays: number;
	reserveDays: number;
	stock: number;
	weeks: number[];
}

export interface ForecastScenario {
	cost: number | null;
	id: ScenarioId;
	leadUsage: number;
	orderByDays: number | null;
	orderKg: number;
	packages: number | null;
	preDeliveryShortage: number;
	weeklyUsage: number;
}

export function orderDelay(plan: ForecastScenario): number | null {
	return plan.orderKg === 0 ? null : Math.floor(plan.orderByDays ?? 0);
}

const decimal = /^(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[.,]\d{1,3})?$/u;
const digitGrouping = /[ \u00a0\u202f]/gu;
const weightFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 3,
});

export function formatWeight(kilograms: number) {
	return kilograms < 1
		? `${weightFormat.format(kilograms * 1000)} г`
		: `${weightFormat.format(kilograms)} кг`;
}

export function initialForecastDraft(): ForecastDraft {
	return {
		coverageDays: "14",
		leadDays: "5",
		reserveDays: "2",
		stock: "",
		weeks: ["", "", "", ""],
	};
}

export function parseQuantity(raw: string, limit: number, minimum = 0) {
	const text = raw.trim();
	if (!decimal.test(text)) {
		return null;
	}
	const value = Number(text.replace(digitGrouping, "").replace(",", "."));
	return value >= minimum && value <= limit ? value : null;
}

function days(raw: string, maximum: number, minimum = 0) {
	const value = parseQuantity(raw, maximum, minimum);
	return value !== null && Number.isInteger(value) ? value : null;
}

export function parseForecastDraft(draft: ForecastDraft): ForecastInput | null {
	const weeks = draft.weeks.flatMap((week) => {
		const value = parseQuantity(week, 1_000_000);
		return value === null ? [] : [value];
	});
	const stock = parseQuantity(draft.stock, 1_000_000);
	const leadDays = days(draft.leadDays, 90);
	const coverageDays = days(draft.coverageDays, 90, 1);
	const reserveDays = days(draft.reserveDays, 30);

	if (
		weeks.length !== draft.weeks.length ||
		stock === null ||
		leadDays === null ||
		coverageDays === null ||
		reserveDays === null
	) {
		return null;
	}

	return { coverageDays, leadDays, reserveDays, stock, weeks };
}

export function parseCustomQuote(
	kilograms: string,
	rubles: string
): SupplierPackQuote | undefined {
	const weight = parseQuantity(kilograms, 1_000_000, 0.001);
	const price = parseQuantity(rubles, 10_000_000);
	if (weight === null || price === null) {
		return;
	}
	return { kilograms: weight, label: "Своя цена", rubles: price };
}

function roundUp(value: number) {
	const nearest = Math.round(value);
	const roundingError = Number.EPSILON * Math.max(1, Math.abs(value)) * 8;
	return Math.abs(value - nearest) <= roundingError
		? nearest
		: Math.ceil(value);
}

export function packOrder(needKg: number, quote: SupplierPackQuote) {
	const packages = roundUp(needKg / quote.kilograms);
	return {
		cost: Math.round(packages * quote.rubles * 100) / 100,
		orderKg: packages * quote.kilograms,
		packages,
	};
}

function scenario(
	id: ScenarioId,
	weeklyUsage: number,
	input: ForecastInput,
	quote: SupplierPackQuote | undefined
): ForecastScenario {
	const daily = weeklyUsage / 7;
	const leadUsage = daily * input.leadDays;
	const projectedStock = Math.max(0, input.stock - leadUsage);
	const need = Math.max(
		0,
		daily * (input.coverageDays + input.reserveDays) - projectedStock
	);
	const order = quote ? packOrder(need, quote) : null;

	return {
		cost: order?.cost ?? null,
		id,
		leadUsage,
		orderByDays:
			daily > 0
				? Math.max(0, input.stock / daily - input.leadDays - input.reserveDays)
				: null,
		orderKg: order?.orderKg ?? roundUp(need * 100) / 100,
		packages: order?.packages ?? null,
		preDeliveryShortage: Math.max(0, leadUsage - input.stock),
		weeklyUsage,
	};
}

export function forecastPurchase(
	input: ForecastInput,
	quote?: SupplierPackQuote
) {
	const average =
		input.weeks.reduce((sum, value) => sum + value, 0) / input.weeks.length;
	return {
		base: scenario("base", average, input, quote),
		high: scenario("high", Math.max(...input.weeks), input, quote),
		low: scenario("low", Math.min(...input.weeks), input, quote),
	};
}
