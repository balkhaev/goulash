import {
	categories,
	regions,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";
import { Input } from "@goulash/ui/components/input";
import { type ChangeEvent, useCallback, useState } from "react";

import { formatWeight, parseQuantity } from "../forecast-model";
import { SupplierFact, SupplierStatus } from "../supplier-facts";
import { estimateDelivery, type PurchaseOffer } from "./delivery-model";
import styles from "./market.module.css";
import { numberFormat } from "./market-data";

const categoryOrder = supplierFilters.shape.category.options;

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
	needKg,
	offer: { supplier },
}: {
	needKg: number | null;
	offer: PurchaseOffer;
}) {
	const [fee, setFee] = useState("");
	const [onRoute, setOnRoute] = useState(false);
	const changeFee = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		setFee(event.currentTarget.value);
	}, []);
	const changeRoute = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		setOnRoute(event.currentTarget.checked);
	}, []);
	const { deliveryPolicy, packQuote } = supplier;
	const feeRubles = parseQuantity(fee, 10_000_000);
	const order =
		needKg === null
			? null
			: estimateDelivery({
					deliveryRubles: feeRubles,
					needKg,
					policy: deliveryPolicy,
					quote: packQuote,
					routeConfirmed: onRoute,
				});
	const freeRoute = order?.freeRouteAvailable === true;
	const applyFreeRoute = freeRoute && onRoute;
	const feeInvalid = !applyFreeRoute && fee.trim() !== "" && feeRubles === null;
	const { freeRouteFromRubles, minimumKilograms, minimumRubles } =
		deliveryPolicy ?? {};

	return (
		<>
			{freeRoute ? (
				<label className={styles.route}>
					<input checked={onRoute} onChange={changeRoute} type="checkbox" />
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
	offers,
	onOfferChange,
	region,
	selectedKey,
}: {
	offers: PurchaseOffer[];
	onOfferChange: (key: string) => void;
	region: SupplierFilters["region"];
	selectedKey: string;
}) {
	const [quantity, setQuantity] = useState("");
	const selected = offers.find(({ key }) => key === selectedKey) ?? offers[0];
	const needKg = parseQuantity(quantity, 1_000_000, 0.001);
	const quantityInvalid = quantity.trim() !== "" && needKg === null;
	const changeOffer = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) =>
			onOfferChange(event.currentTarget.value),
		[onOfferChange]
	);
	const changeQuantity = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		setQuantity(event.currentTarget.value);
	}, []);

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
							value={quantity}
						/>
						<small id="market-order-weight-hint">
							{quantityInvalid
								? "Введите вес от 0,001 до 1 000 000 кг."
								: "Объём округляется вверх до целых упаковок."}
						</small>
					</label>
					<DeliveryEstimate
						key={`${region}:${selected.key}`}
						needKg={needKg}
						offer={selected}
					/>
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
