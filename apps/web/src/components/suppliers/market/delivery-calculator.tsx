import {
	categories,
	regions,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { Input } from "@goulash/ui/components/input";
import { ArrowRight } from "lucide-react";
import { type ChangeEvent, useCallback } from "react";

import { formatWeight, parseQuantity } from "../forecast-model";
import { SupplierFact, SupplierStatus } from "../supplier-facts";
import {
	type DeliverySettings,
	deliveryQuote,
	estimateDelivery,
	type PurchaseOffer,
} from "./delivery-model";
import styles from "./market.module.css";
import { numberFormat } from "./market-data";

const categoryOrder = supplierFilters.shape.category.options;
const quantityFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 3,
	useGrouping: false,
});

export type MarketQuantity =
	| string
	| { category: SupplierFilters["category"]; needKg: number };

function rubles(value: number) {
	return `${numberFormat.format(value)} ₽`;
}

function OrderTotals({
	order,
}: {
	order: ReturnType<typeof estimateDelivery>;
}) {
	const { cost, delivery, minimumMet, orderKg, packages, total } = order;
	const pending = minimumMet ? "Укажите тариф" : "Партия ниже минимума";
	return (
		<dl aria-live="polite" className={styles.totals}>
			<div>
				<dt>К заказу</dt>
				<dd>
					{packages} упак. · {formatWeight(orderKg)}
				</dd>
			</div>
			<div>
				<dt>Товар</dt>
				<dd>{rubles(cost)}</dd>
			</div>
			<div>
				<dt>Доставка</dt>
				<dd>{delivery === null ? "—" : rubles(delivery)}</dd>
			</div>
			<div className={styles.total}>
				<dt>С доставкой</dt>
				<dd>
					{total === null ? (
						pending
					) : (
						<>
							<strong>{rubles(total)}</strong>
							<small>{rubles(total / orderKg)}/кг</small>
						</>
					)}
				</dd>
			</div>
		</dl>
	);
}

function DeliveryEstimate({
	delivery,
	needKg,
	onDeliveryChange,
	offer: { supplier },
}: {
	delivery: DeliverySettings;
	needKg: number | null;
	onDeliveryChange: (settings: DeliverySettings) => void;
	offer: PurchaseOffer;
}) {
	const { fee, routeConfirmed } = delivery;
	const changeFee = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			onDeliveryChange({ ...delivery, fee: event.currentTarget.value }),
		[delivery, onDeliveryChange]
	);
	const changeRoute = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			onDeliveryChange({
				...delivery,
				routeConfirmed: event.currentTarget.checked,
			}),
		[delivery, onDeliveryChange]
	);
	const { deliveryPolicy, packQuote } = supplier;
	const shipping = deliveryQuote(delivery, deliveryPolicy);
	const order =
		needKg === null
			? null
			: estimateDelivery({
					...shipping,
					needKg,
					quote: packQuote,
				});
	const freeRoute = order?.freeRouteAvailable === true;
	const applyFreeRoute = freeRoute && routeConfirmed;
	const feeInvalid =
		!applyFreeRoute && fee.trim() !== "" && shipping.deliveryRubles === null;
	const { freeRouteFromRubles, minimumKilograms, minimumRubles } =
		deliveryPolicy ?? {};

	return (
		<>
			{freeRoute ? (
				<label className={styles.route}>
					<input
						checked={routeConfirmed}
						onChange={changeRoute}
						type="checkbox"
					/>
					<span>Адрес входит в бесплатный маршрут поставщика</span>
				</label>
			) : null}
			<label className={styles.control} htmlFor="market-delivery-fee">
				<span>Тариф доставки, ₽</span>
				<Input
					aria-describedby="market-delivery-fee-hint"
					aria-invalid={feeInvalid || undefined}
					disabled={applyFreeRoute}
					id="market-delivery-fee"
					inputMode="decimal"
					maxLength={18}
					onChange={changeFee}
					placeholder="По тарифу поставщика"
					value={applyFreeRoute ? "0" : fee}
				/>
				<small id="market-delivery-fee-hint">
					{feeInvalid
						? "Укажите сумму от 0 до 10 000 000 ₽."
						: "Введите тариф для вашего адреса и веса партии."}
				</small>
			</label>
			{order ? <OrderTotals order={order} /> : null}
			{order && !order.minimumMet ? (
				<p className={styles.notice}>
					Минимум для доставки
					{minimumKilograms ? ` от ${formatWeight(minimumKilograms)}` : ""}
					{minimumRubles ? ` от ${rubles(minimumRubles)}` : ""}.
				</p>
			) : null}
			{freeRouteFromRubles === undefined ? null : (
				<p className={styles.muted}>
					Бесплатно от {rubles(freeRouteFromRubles)} на маршруте поставщика.
				</p>
			)}
		</>
	);
}

export function DeliveryCalculator({
	delivery,
	offers,
	onDeliveryChange,
	onOfferChange,
	onQuantityChange,
	onUseOffer,
	quantity,
	region,
	selected,
}: {
	delivery: DeliverySettings;
	offers: PurchaseOffer[];
	onDeliveryChange: (settings: DeliverySettings) => void;
	onOfferChange: (key: string) => void;
	onQuantityChange: (value: string) => void;
	onUseOffer: () => void;
	quantity: MarketQuantity;
	region: SupplierFilters["region"];
	selected?: PurchaseOffer;
}) {
	const fromForecast =
		typeof quantity !== "string" && quantity.category === selected?.category
			? quantity.needKg
			: null;
	const weight = typeof quantity === "string" ? quantity : "";
	const needKg = fromForecast ?? parseQuantity(weight, 1_000_000, 0.001);
	const quantityInvalid = weight.trim() !== "" && needKg === null;
	let weightHint = "Объём округляется вверх до целых упаковок.";
	if (quantityInvalid) {
		weightHint = "Введите вес от 0,001 до 1 000 000 кг.";
	}
	if (fromForecast !== null) {
		weightHint = "Потребность из базового сценария прогноза.";
	}
	const changeOffer = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) =>
			onOfferChange(event.currentTarget.value),
		[onOfferChange]
	);
	const changeQuantity = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			onQuantityChange(event.currentTarget.value),
		[onQuantityChange]
	);

	return (
		<section
			aria-labelledby="delivery-calculator-title"
			className={styles.panel}
			id="delivery-calculator"
			tabIndex={-1}
		>
			<div className={styles.panelHeader}>
				<h3 id="delivery-calculator-title">Стоимость с доставкой</h3>
				<span className={styles.region}>{regions[region]}</span>
			</div>
			{selected ? (
				<div className={styles.calculator}>
					<label className={styles.control} htmlFor="market-order-offer">
						<span>Товар и поставщик</span>
						<select
							id="market-order-offer"
							onChange={changeOffer}
							value={selected.key}
						>
							{categoryOrder.map((category) => (
								<optgroup key={category} label={categories[category].label}>
									{offers
										.filter((offer) => offer.category === category)
										.map(({ key, supplier }) => (
											<option key={key} value={key}>
												{supplier.packQuote.label} · {supplier.name}
											</option>
										))}
								</optgroup>
							))}
						</select>
					</label>
					<div className={styles.quote}>
						<SupplierFact field="price" supplier={selected.supplier} />
						<SupplierStatus supplier={selected.supplier} />
					</div>
					<label className={styles.control} htmlFor="market-order-weight">
						<span>Нужный объём, кг</span>
						<Input
							aria-describedby="market-order-weight-hint"
							aria-invalid={quantityInvalid || undefined}
							id="market-order-weight"
							inputMode="decimal"
							maxLength={18}
							onChange={changeQuantity}
							placeholder="Например, 50"
							value={
								fromForecast === null
									? weight
									: quantityFormat.format(fromForecast)
							}
						/>
						<small id="market-order-weight-hint">{weightHint}</small>
					</label>
					<DeliveryEstimate
						delivery={delivery}
						needKg={needKg}
						offer={selected}
						onDeliveryChange={onDeliveryChange}
					/>
					<div>
						<Button onClick={onUseOffer} variant="outline">
							В прогноз <ArrowRight aria-hidden="true" data-icon="inline-end" />
						</Button>
					</div>
					<details className={styles.deliveryTerms}>
						<summary>Условия поставщика</summary>
						<dl>
							<div>
								<dt>Доставка</dt>
								<dd>
									<SupplierFact field="delivery" supplier={selected.supplier} />
								</dd>
							</div>
							<div>
								<dt>Минимальный заказ</dt>
								<dd>
									<SupplierFact field="minimum" supplier={selected.supplier} />
								</dd>
							</div>
							<div>
								<dt>Наличие</dt>
								<dd>
									<SupplierFact
										field="availability"
										supplier={selected.supplier}
									/>
								</dd>
							</div>
						</dl>
					</details>
				</div>
			) : (
				<p className={styles.muted}>
					Для этого региона пока нет цен с указанной фасовкой.
				</p>
			)}
		</section>
	);
}
