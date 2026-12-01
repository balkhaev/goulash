import type { SupplierPackQuote } from "@goulash/api/suppliers/model";
import {
	AlertTriangle,
	ArrowUpRight,
	CalendarClock,
	PackageCheck,
} from "lucide-react";
import styles from "./forecast.module.css";
import {
	type ForecastInput,
	type ForecastScenario,
	formatWeight,
	type ScenarioId,
} from "./forecast-model";

const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const kilograms = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 });
const sequence = ["low", "base", "high"] as const;
const scenarioLabels: Record<ScenarioId, string> = {
	base: "Базовый",
	high: "Высокий расход",
	low: "Низкий расход",
};

function orderTiming(plan: ForecastScenario) {
	if (plan.orderKg === 0) {
		return "Запаса достаточно";
	}
	const days = Math.floor(plan.orderByDays ?? 0);
	return days > 0
		? `Не позднее чем через ${format.format(days)} дн.`
		: "Заказать сегодня";
}

export function ForecastResults({
	input,
	plans,
	quote,
	priceSource,
}: {
	input: ForecastInput;
	plans: Record<ScenarioId, ForecastScenario>;
	quote?: SupplierPackQuote;
	priceSource?: { url: string; checkedAt: string };
}) {
	const { base, high } = plans;
	const scale = Math.max(high.orderKg, 1);
	return (
		<section aria-labelledby="forecast-results" className={styles.results}>
			<h2 id="forecast-results">План закупки</h2>
			<p className={styles.resultsHint}>
				На {format.format(input.coverageDays)} дн. после поставки и{" "}
				{format.format(input.reserveDays)} дн. резерва
			</p>
			<div className={styles.baseline}>
				<div className={styles.baselineItem}>
					<PackageCheck aria-hidden="true" size={18} />
					<div>
						<span>К заказу сегодня · базовый сценарий</span>
						<strong>{kilograms.format(base.orderKg)} кг</strong>
						{base.packages === null || !quote ? null : (
							<small>
								{format.format(base.packages)} уп. по{" "}
								{formatWeight(quote.kilograms)}
							</small>
						)}
					</div>
				</div>
				<div className={styles.baselineItem}>
					<CalendarClock aria-hidden="true" size={18} />
					<div>
						<span>Крайний срок заказа</span>
						<strong className={styles.timing}>{orderTiming(base)}</strong>
						<small>
							{format.format(input.leadDays)} дн. ожидания ·{" "}
							{format.format(base.leadUsage)} кг расхода
						</small>
					</div>
				</div>
			</div>
			{base.preDeliveryShortage > 0.000_001 ? (
				<p className={styles.warning}>
					<AlertTriangle aria-hidden="true" size={19} />
					<span>
						До поставки может не хватить{" "}
						<strong>{format.format(base.preDeliveryShortage)} кг</strong> при
						базовом расходе. Этот объём нужно найти раньше.
					</span>
				</p>
			) : null}
			<div className={styles.scenarioList}>
				{sequence.map((key) => {
					const item = plans[key];
					return (
						<div
							className={styles.scenario}
							data-active={key === "base"}
							key={key}
						>
							<div className={styles.scenarioTitle}>
								<h3>{scenarioLabels[key]}</h3>
								<span>{format.format(item.weeklyUsage)} кг/нед.</span>
							</div>
							<div aria-hidden="true" className={styles.bar}>
								<span
									style={{ inlineSize: `${(item.orderKg / scale) * 100}%` }}
								/>
							</div>
							<div className={styles.scenarioValues}>
								<strong>{kilograms.format(item.orderKg)} кг к заказу</strong>
								{item.cost === null ? null : (
									<span>≈ {format.format(item.cost)} ₽</span>
								)}
							</div>
							{item.preDeliveryShortage > 0.000_001 && key !== "base" ? (
								<p className={styles.scenarioRisk}>
									До поставки может не хватить{" "}
									{format.format(item.preDeliveryShortage)} кг
								</p>
							) : null}
						</div>
					);
				})}
			</div>
			{quote ? (
				<p className={styles.source}>
					Оценка стоимости товара. Доставку и минимальную сумму заказа
					учитывайте по условиям продавца.{" "}
					{priceSource ? (
						<a href={priceSource.url} rel="noreferrer noopener" target="_blank">
							Цена на {priceSource.checkedAt.split("-").reverse().join(".")}{" "}
							<ArrowUpRight aria-hidden="true" size={13} />
						</a>
					) : null}
				</p>
			) : null}
			<details className={styles.method}>
				<summary>Как считается прогноз</summary>
				<p>
					В основе базового сценария средний расход за четыре недели. Для
					низкого и высокого расхода берём минимальную и максимальную неделю из
					введённых.
				</p>
				<p>
					Объём рассчитан для заказа сегодня. Из остатка вычитаем расход за
					время ожидания и пополняем запас на плановый период и резерв. Фасовка
					округляет объём до целых упаковок. Если закажете позже, пересчитайте
					объём по новому остатку.
				</p>
			</details>
		</section>
	);
}
