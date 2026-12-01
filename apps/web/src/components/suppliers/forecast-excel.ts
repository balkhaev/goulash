import { categories, regions } from "@goulash/api/suppliers/model";
import type { CellObject, Row, SheetData } from "write-excel-file/browser";

import {
	forecastPurchase,
	orderDelay,
	parseForecastDraft,
	scenarioLabels,
	scenarioSequence,
} from "./forecast-model";
import { estimateForecastDelivery } from "./market/delivery-model";
import { type ForecastPlan, formatForecastDate } from "./saved-forecast";

const quantityFormat = "#,##0.000";
const moneyFormat = "#,##0.00";
const columns = [34, 20, 17, 15, 20, 21, 20, 18, 19].map((width) => ({
	width,
}));
const sheetOptions = { columns, sheet: "План закупки", showGridLines: false };

function note(value: string, startColumn = 0): CellObject {
	return {
		columnSpan: columns.length - startColumn,
		type: String,
		value,
		wrap: true,
	};
}

function section(value: string): Row {
	return [
		{
			...note(value),
			backgroundColor: "#E6EEE2",
			fontWeight: "bold",
			height: 22,
		},
	];
}

function line(label: string, value: string): Row {
	return [label, { ...note(value, 1), alignVertical: "center", height: 28 }];
}

function numberCell(value: number | null, format = "0"): CellObject | null {
	return value === null
		? null
		: { align: "right", format, type: Number, value };
}

export function forecastSheet(
	plan: ForecastPlan,
	name: string,
	asOf: string
): SheetData {
	const input = parseForecastDraft(plan.draft);
	if (!input) {
		throw new Error("Invalid forecast");
	}
	const { filters, pricing } = plan;
	const scenarios = forecastPurchase(input, pricing?.quote);
	const header = [
		"Сценарий",
		"Расход, кг/нед.",
		"Заказ, кг",
		"Упаковок",
		"Товар, ₽",
		"Дефицит до поставки, кг",
		"Крайний срок, дней",
	];
	if (pricing?.delivery) {
		header.push("Доставка, ₽", "С доставкой, ₽");
	}
	const rows: SheetData = [
		[],
		[{ ...note("План закупки"), fontSize: 15, fontWeight: "bold", height: 24 }],
		line("Название", name),
		line(
			"Категория и регион",
			`${categories[filters.category].label} · ${regions[filters.region]}`
		),
		line("Дата расчёта", formatForecastDate(asOf)),
	];
	if (plan.sample) {
		rows.push([
			{ ...note("Пример с демонстрационными данными"), textColor: "#77402A" },
		]);
	}
	rows.push(
		[],
		header.map((value) => ({
			align: "center",
			alignVertical: "center",
			backgroundColor: "#2B4134",
			fontWeight: "bold",
			height: 29,
			textColor: "#FFFFFF",
			value,
			wrap: true,
		})),
		...scenarioSequence.map((id): Row => {
			const item = scenarios[id];
			const row: Row = [
				{ type: String, value: scenarioLabels[id] },
				numberCell(item.weeklyUsage, quantityFormat),
				numberCell(item.orderKg, quantityFormat),
				numberCell(item.packages),
				numberCell(item.cost, moneyFormat),
				numberCell(item.preDeliveryShortage, quantityFormat),
				numberCell(orderDelay(item)),
			];
			if (pricing?.delivery) {
				const delivery = estimateForecastDelivery(item, pricing);
				row.push(
					numberCell(delivery?.delivery ?? null, moneyFormat),
					numberCell(delivery?.total ?? null, moneyFormat)
				);
			}
			if (id === "base") {
				return row.map((cell) =>
					cell && typeof cell === "object"
						? { ...cell, backgroundColor: "#EEF3E9", fontWeight: "bold" }
						: cell
				);
			}
			return row;
		}),
		[
			{
				...note(
					"Объём рассчитан для заказа в дату расчёта. Срок указан в днях от этой даты: 0 — заказать в тот же день, пустая ячейка — запаса достаточно."
				),
				height: 29,
			},
		],
		[],
		section("Исходные данные"),
		...input.weeks.map((week, index) => [
			`Неделя ${index + 1}, кг`,
			numberCell(week, quantityFormat),
		]),
		["Остаток на дату расчёта, кг", numberCell(input.stock, quantityFormat)],
		["Ожидание поставки, дней", numberCell(input.leadDays)],
		["Запас после поставки, дней", numberCell(input.coverageDays)],
		["Резерв, дней", numberCell(input.reserveDays)]
	);
	if (pricing) {
		const { quote, source } = pricing;
		rows.push(
			[],
			section("Фасовка и цена"),
			line(
				"Предложение",
				source ? `${source.name} · ${quote.label}` : "Цена введена вручную"
			),
			["Вес упаковки, кг", numberCell(quote.kilograms, quantityFormat)],
			["Цена упаковки, ₽", numberCell(quote.rubles, moneyFormat)]
		);
		if (source) {
			rows.push(
				line(
					"Дата сверки цены",
					source.checkedAt.split("-").reverse().join(".")
				),
				line("Источник цены", source.url)
			);
		}
		rows.push([
			{
				...note(
					pricing.delivery
						? "Доставка учитывает сохранённый тариф и условия поставщика. Пустая ячейка означает, что тариф неизвестен, партия ниже минимума или заказ не нужен."
						: "Указана стоимость товара. Условия доставки и минимальный заказ зависят от поставщика."
				),
				height: 22,
			},
		]);
	}
	return rows;
}

export async function downloadForecast(plan: ForecastPlan, name: string) {
	const asOf = plan.asOf ?? new Date().toISOString();
	const { default: writeExcelFile } = await import("write-excel-file/browser");
	const filename = `goulash-план-${plan.filters.category}-${asOf.slice(0, 10)}.xlsx`;
	await writeExcelFile(forecastSheet(plan, name, asOf), sheetOptions, {
		fontFamily: "Arial",
		fontSize: 10,
	}).toFile(filename);
}
