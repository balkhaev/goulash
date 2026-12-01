import assert from "node:assert/strict";
import { test } from "node:test";

import { forecastSheet } from "./forecast-excel";
import { parseSavedForecasts, type SavedForecast } from "./saved-forecast";

const saved: SavedForecast = {
	id: "414f5539-ff3a-4614-85bf-a439bc73fcbc",
	name: "Мука для хлеба",
	plan: {
		asOf: "2026-12-01T10:00:00.000Z",
		draft: {
			coverageDays: "14",
			leadDays: "5",
			reserveDays: "2",
			stock: "65",
			weeks: ["78", "92", "84", "96"],
		},
		filters: { category: "flour", region: "moscow" },
		pricing: {
			quote: { kilograms: 25, label: "Мука высшего сорта ГОСТ", rubles: 808 },
			source: {
				checkedAt: "2026-12-01",
				name: "Раменский комбинат хлебопродуктов",
				url: "https://ramkhp.ru/shop/flour/",
			},
		},
		sample: false,
	},
	savedAt: "2026-12-01T10:03:00.000Z",
};

test("restores dated purchase inputs and pack price while skipping malformed records", () => {
	const invalid = {
		...saved,
		plan: { ...saved.plan, draft: { ...saved.plan.draft, weeks: ["1"] } },
	};
	const restored = parseSavedForecasts(JSON.stringify([invalid, saved, null]));
	assert.deepEqual(restored, [saved]);
	assert.deepEqual(parseSavedForecasts("corrupted"), []);
});

test("exports numeric quantities, costs and shortage with the saved source", () => {
	const rows = forecastSheet(saved.plan, saved.name, saved.plan.asOf);
	const values = rows.map((row) =>
		row.map((cell) => {
			if (cell && typeof cell === "object" && "value" in cell) {
				return cell.value;
			}
			return cell;
		})
	);
	const base = values.find(([label]) => label === "Базовый");
	const high = values.find(([label]) => label === "Высокий расход");
	assert.deepEqual(base, ["Базовый", 87.5, 200, 8, 6464, 0, 0]);
	assert.ok(Math.abs(Number(high?.[5]) - 3.5714) < 0.0001);
	assert.deepEqual(
		values.find(([label]) => label === "Источник цены"),
		["Источник цены", "https://ramkhp.ru/shop/flour/"]
	);
});

test("leaves price and packaging blank when the plan has no quote", () => {
	const rows = forecastSheet(
		{ ...saved.plan, pricing: undefined },
		saved.name,
		saved.plan.asOf
	);
	const row = rows.find(
		([label]) =>
			label &&
			typeof label === "object" &&
			"value" in label &&
			label.value === "Базовый"
	);
	assert.equal(row?.[3], null);
	assert.equal(row?.[4], null);
});

test("restores delivery terms and exports the tariff applied to each scenario", () => {
	const priced = {
		...saved,
		plan: {
			...saved.plan,
			pricing: {
				delivery: {
					deliveryRubles: 500,
					policy: { freeRouteFromRubles: 7000, minimumKilograms: 190 },
					routeConfirmed: true,
				},
				quote: { kilograms: 25, label: "Мука", rubles: 808 },
			},
		},
	};
	const [restored] = parseSavedForecasts(JSON.stringify([priced]));
	assert.deepEqual(restored, priced);
	const rows = forecastSheet(restored.plan, restored.name, restored.plan.asOf);
	const totals = rows.flatMap((row) => {
		const [label] = row;
		if (
			!label ||
			typeof label !== "object" ||
			!("type" in label) ||
			label.type !== String ||
			row.length !== 9
		) {
			return [];
		}
		return [
			row
				.slice(7)
				.map((cell) =>
					cell && typeof cell === "object" && "value" in cell
						? cell.value
						: null
				),
		];
	});
	assert.deepEqual(totals, [
		[null, null],
		[500, 6964],
		[0, 7272],
	]);
});
