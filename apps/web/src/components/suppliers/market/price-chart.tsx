import { type ChangeEvent, useCallback, useState } from "react";
import styles from "./market.module.css";
import {
	type MarketPriceKey,
	marketPriceViews,
	monthlyPrices,
	numberFormat,
} from "./market-data";

const width = 1000;
const height = 200;
const shortMonth = new Intl.DateTimeFormat("ru-RU", {
	month: "short",
	timeZone: "UTC",
});
const fullMonth = new Intl.DateTimeFormat("ru-RU", {
	month: "long",
	timeZone: "UTC",
	year: "numeric",
});
const changeFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 1,
	signDisplay: "exceptZero",
	style: "percent",
});
const axesMonths = [0, 4, 8, monthlyPrices.length - 1];

function monthDate(month: string) {
	return new Date(`${month}-01T00:00:00Z`);
}

function marketScale(values: number[]) {
	const max = Math.max(...values);
	const min = Math.min(...values);
	const target = Math.max(max - min, 1) / 4;
	const factor = 10 ** Math.floor(Math.log10(target));
	const step =
		([1, 2, 5, 10].find((candidate) => factor * candidate >= target) ?? 10) *
		factor;
	const bottom = Math.floor(min / step);
	const top = Math.max(bottom + 1, Math.ceil(max / step));

	return {
		ticks: Array.from(
			{ length: top - bottom + 1 },
			(_, index) => (top - index) * step
		),
		y(value: number) {
			return ((top * step - value) / ((top - bottom) * step)) * height;
		},
	};
}

function plotPath(key: MarketPriceKey, y: (value: number) => number) {
	let hasPrevious = false;
	return monthlyPrices
		.flatMap((row, index) => {
			const price = row[key];
			if (price === null) {
				hasPrevious = false;
				return [];
			}
			const command = hasPrevious ? "L" : "M";
			hasPrevious = true;
			const x = (index / (monthlyPrices.length - 1)) * width;
			return [`${command}${x.toFixed(2)},${y(price).toFixed(2)}`];
		})
		.join(" ");
}

function PricePlot({
	lines,
}: {
	lines: (typeof marketPriceViews)[number]["lines"];
}) {
	const values = lines.flatMap(({ key }) =>
		monthlyPrices.flatMap((row) => (row[key] === null ? [] : [row[key]]))
	);
	if (values.length < 2) {
		return null;
	}
	const { ticks, y } = marketScale(values);
	return (
		<div aria-hidden="true" className={styles.chart}>
			<div className={styles.axisY}>
				{ticks.map((tick) => (
					<span key={tick}>{numberFormat.format(tick)}</span>
				))}
			</div>
			<div className={styles.plot}>
				<svg
					className={styles.svg}
					preserveAspectRatio="none"
					viewBox={`0 0 ${width} ${height}`}
				>
					<title>Динамика средних цен, рублей за килограмм</title>
					{ticks.map((tick) => (
						<line
							className={styles.gridLine}
							key={tick}
							vectorEffect="non-scaling-stroke"
							x1={0}
							x2={width}
							y1={y(tick)}
							y2={y(tick)}
						/>
					))}
					{lines.map(({ key }, index) => (
						<path
							className={styles.priceLine}
							d={plotPath(key, y)}
							data-series={index}
							key={key}
							vectorEffect="non-scaling-stroke"
						/>
					))}
				</svg>
				<div className={styles.axisX}>
					{axesMonths.map((index) => {
						const row = monthlyPrices[index];
						if (!row) {
							return null;
						}
						const date = monthDate(row.month);
						return (
							<span
								key={row.month}
								style={{
									left: `${(index / (monthlyPrices.length - 1)) * 100}%`,
								}}
							>
								{shortMonth.format(date)}
								{index === 0 || index === monthlyPrices.length - 1
									? ` ’${row.month.slice(2, 4)}`
									: ""}
							</span>
						);
					})}
				</div>
			</div>
		</div>
	);
}

function PriceSummary({
	lines,
}: {
	lines: (typeof marketPriceViews)[number]["lines"];
}) {
	return (
		<dl className={styles.seriesStats}>
			{lines.map(({ key, label }) => {
				const actual = monthlyPrices.flatMap((row) => {
					const price = row[key];
					return price === null ? [] : [{ month: row.month, price }];
				});
				const [first] = actual;
				const last = actual.at(-1);
				if (!(first && last)) {
					return null;
				}
				return (
					<div key={key}>
						<dt>
							{label} · {fullMonth.format(monthDate(last.month))}
						</dt>
						<dd>
							{numberFormat.format(last.price)} ₽/кг{" "}
							<small>
								{changeFormat.format(last.price / first.price - 1)} за период
							</small>
						</dd>
					</div>
				);
			})}
		</dl>
	);
}

function PriceTable({
	lines,
}: {
	lines: (typeof marketPriceViews)[number]["lines"];
}) {
	return (
		<details className={styles.priceTable}>
			<summary>Показать цены по месяцам</summary>
			<table>
				<caption className="sr-only">Средние цены, рублей за килограмм</caption>
				<thead>
					<tr>
						<th scope="col">Месяц</th>
						{lines.map(({ key, label }) => (
							<th key={key} scope="col">
								{label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{monthlyPrices.map((row) => (
						<tr key={row.month}>
							<th scope="row">{fullMonth.format(monthDate(row.month))}</th>
							{lines.map(({ key }) => (
								<td key={key}>
									{row[key] === null ? "—" : numberFormat.format(row[key])}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</details>
	);
}

export function PriceChart({
	initialView = "retail",
}: {
	initialView?: string;
}) {
	const [priceView, setPriceView] = useState(initialView);
	const view = marketPriceViews.find(({ value }) => value === priceView);
	const changeView = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
		setPriceView(event.currentTarget.value);
	}, []);
	if (!view) {
		return null;
	}

	return (
		<section aria-labelledby="market-prices-title" className={styles.panel}>
			<div className={styles.panelHeader}>
				<h3 id="market-prices-title">Цены по месяцам</h3>
				<label className={styles.control} htmlFor="market-price-series">
					<span>Ряд цен</span>
					<select
						id="market-price-series"
						onChange={changeView}
						value={priceView}
					>
						{marketPriceViews.map(({ label, value }) => (
							<option key={value} value={value}>
								{label}
							</option>
						))}
					</select>
				</label>
			</div>
			<p className={styles.muted}>{view.description}</p>
			{view.lines.length ? (
				<>
					<div className={styles.legend}>
						{view.lines.map(({ key, label }, index) => (
							<span data-series={index} key={key}>
								{label}
							</span>
						))}
						<span className={styles.unit}>₽/кг</span>
					</div>
					<PricePlot lines={view.lines} />
					<PriceSummary lines={view.lines} />
					<PriceTable lines={view.lines} />
					<p className={styles.source}>
						<span>Росстат</span>
						{view.sources.map(({ label, url }) => (
							<a href={url} key={url} rel="noreferrer noopener" target="_blank">
								{label}
							</a>
						))}
					</p>
				</>
			) : null}
		</section>
	);
}
