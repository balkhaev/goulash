"use client";

import { sourceUrl, supplierFilters } from "@goulash/api/suppliers/model";
import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

import { parseForecastDraft } from "./forecast-model";
import { deliveryFeeLimit } from "./market/delivery-model";

export const forecastNameLimit = 100;

const draftText = z.string().max(14);
const draft = z
	.object({
		coverageDays: draftText,
		leadDays: draftText,
		reserveDays: draftText,
		stock: draftText,
		weeks: z.tuple([draftText, draftText, draftText, draftText]),
	})
	.refine((value) => parseForecastDraft(value) !== null);

const quote = z.object({
	kilograms: z.number().min(0.001).max(1_000_000),
	label: z.string().min(1),
	rubles: z.number().min(0).max(10_000_000),
});

const plan = z.object({
	asOf: z.iso.datetime().optional(),
	draft,
	filters: supplierFilters,
	pricing: z
		.object({
			delivery: z
				.object({
					deliveryRubles: z.number().min(0).max(deliveryFeeLimit).nullable(),
					policy: z
						.object({
							freeRouteFromRubles: z.number().nonnegative().optional(),
							minimumKilograms: z.number().nonnegative().optional(),
							minimumRubles: z.number().nonnegative().optional(),
						})
						.optional(),
					routeConfirmed: z.boolean(),
				})
				.optional(),
			quote,
			source: z
				.object({
					checkedAt: z.iso.date(),
					name: z.string().min(1),
					url: sourceUrl,
				})
				.optional(),
		})
		.optional(),
	sample: z.boolean(),
});

const savedForecast = z.object({
	id: z.uuid(),
	name: z.string().trim().min(1).max(forecastNameLimit),
	plan: plan.extend({ asOf: z.iso.datetime() }),
	savedAt: z.iso.datetime(),
});

export type ForecastPlan = z.infer<typeof plan>;
export type SavedForecast = z.infer<typeof savedForecast>;

const storageKey = "goulash:forecasts:v1";
const dateFormat = new Intl.DateTimeFormat("ru-RU", {
	dateStyle: "short",
	timeStyle: "short",
});

export function formatForecastDate(iso: string) {
	return dateFormat.format(new Date(iso));
}

function read() {
	try {
		return window.localStorage.getItem(storageKey) ?? "";
	} catch {
		return "";
	}
}

function subscribe(listener: () => void) {
	window.addEventListener("storage", listener);
	window.addEventListener(storageKey, listener);
	return () => {
		window.removeEventListener("storage", listener);
		window.removeEventListener(storageKey, listener);
	};
}

export function parseSavedForecasts(raw: string): SavedForecast[] {
	try {
		const value: unknown = JSON.parse(raw);
		if (!Array.isArray(value)) {
			return [];
		}
		return value.flatMap((item: unknown) => {
			const result = savedForecast.safeParse(item);
			return result.success ? [result.data] : [];
		});
	} catch {
		return [];
	}
}

export function useSavedForecasts() {
	const raw = useSyncExternalStore(subscribe, read, () => "");
	return useMemo(() => parseSavedForecasts(raw), [raw]);
}

function update(edit: (current: SavedForecast[]) => SavedForecast[]) {
	try {
		const current = parseSavedForecasts(
			window.localStorage.getItem(storageKey) ?? ""
		);
		window.localStorage.setItem(storageKey, JSON.stringify(edit(current)));
	} catch {
		return false;
	}
	window.dispatchEvent(new Event(storageKey));
	return true;
}

export function writeForecast(forecast: SavedForecast) {
	return update((current) => [
		forecast,
		...current.filter(({ id }) => id !== forecast.id),
	]);
}

export function removeForecast(id: string) {
	return update((current) => current.filter((forecast) => forecast.id !== id));
}
