import { Button } from "@goulash/ui/components/button";
import {
	AlertTriangle,
	ArrowRight,
	ArrowUpRight,
	CalendarClock,
	PackageCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import styles from "./forecast.module.css";
import {
	type ForecastInput,
	type ForecastScenario,
	formatWeight,
	orderDelay,
	type ScenarioId,
	scenarioLabels,
	scenarioSequence,
} from "./forecast-model";
import { estimateForecastDelivery } from "./market/delivery-model";
import type { ForecastPlan } from "./saved-forecast";

const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
const kilograms = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 });
function orderTiming(plan: ForecastScenario, historical: boolean) {
	const days = orderDelay(plan);
	if (days === null) {
		return "Запаса достаточно";
	}
	if (historical) {
		return days > 0
			? `+ ${format.format(days)} дн. от даты расчёта`
			: "В дату расчёта";
	}
	return days > 0
		? `Не позднее чем через ${format.format(days)} дн.`
		: "Заказать сегодня";
}

export function ForecastResults({
	actions,
	historical,
	input,
	onDelivery,
	plans,
	pricing,
}: {
	actions?: ReactNode;
	historical: boolean;
	input: ForecastInput;
	onDelivery?: () => void;
	plans: Record<ScenarioId, ForecastScenario>;
	pricing?: ForecastPlan["pricing"];
}) {
	const { base, high } = plans;
	const quote = pricing?.quote;
	const priceSource = pricing?.source;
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
						<span>
							{historical ? "К заказу на дату расчёта" : "К заказу сегодня"} ·
							базовый сценарий
						</span>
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
						<strong className={styles.timing}>
							{orderTiming(base, historical)}
						</strong>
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
				{scenarioSequence.map((key) => {
					const item = plans[key];
					const delivery = estimateForecastDelivery(item, pricing);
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
									<span>Товар · {format.format(item.cost)} ₽</span>
								)}
							</div>
							{typeof delivery?.total === "number" &&
							typeof delivery.delivery === "number" ? (
								<div className={styles.scenarioValues}>
									<strong>
										С доставкой · {format.format(delivery.total)} ₽
									</strong>
									<span>Тариф · {format.format(delivery.delivery)} ₽</span>
								</div>
							) : null}
							{delivery?.minimumMet === false ? (
								<p className={styles.scenarioRisk}>
									Партия ниже минимума доставки
								</p>
							) : null}
							{delivery?.minimumMet && delivery.total === null ? (
								<p className={styles.scenarioRisk}>
									Укажите тариф в анализе рынка
								</p>
							) : null}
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
					{pricing.delivery
						? "Итог учитывает тариф для выбранного поставщика и региона. "
						: "Показана стоимость товара. "}
					{priceSource ? (
						<a href={priceSource.url} rel="noreferrer noopener" target="_blank">
							Цена на {priceSource.checkedAt.split("-").reverse().join(".")}{" "}
							<ArrowUpRight aria-hidden="true" size={13} />
						</a>
					) : null}
				</p>
			) : null}
			{onDelivery ? (
				<Button
					className={styles.action}
					onClick={onDelivery}
					variant="outline"
				>
					{pricing && !pricing.delivery
						? "Сравнить с каталогом в анализе рынка"
						: "Рассчитать доставку"}
					<ArrowRight aria-hidden="true" data-icon="inline-end" />
				</Button>
			) : null}
			{actions}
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
