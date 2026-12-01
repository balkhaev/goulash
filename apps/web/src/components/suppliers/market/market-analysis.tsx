import type { SupplierFilters } from "@goulash/api/suppliers/model";

import directory from "../directory.module.css";
import { DeliveryCalculator } from "./delivery-calculator";
import type { PurchaseOffer } from "./delivery-model";
import styles from "./market.module.css";
import { numberFormat, regionalProduction } from "./market-data";
import { PriceChart } from "./price-chart";

export function MarketAnalysis({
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
	return (
		<section
			aria-labelledby="market-analysis-title"
			className={styles.market}
			id="market-analysis"
			tabIndex={-1}
		>
			<header className={styles.marketHeading}>
				<h2 className={directory.displayTitle} id="market-analysis-title">
					Анализ рынка
				</h2>
				<p className={styles.muted}>Москва и Московская область</p>
			</header>
			<div className={styles.marketContext}>
				<div>
					<strong>
						{numberFormat.format(regionalProduction.total)} тыс. т
					</strong>
					<p>
						Выпуск хлебобулочных изделий недлительного хранения за
						январь–сентябрь 2026 года
					</p>
				</div>
				<dl>
					<div>
						<dt>Москва</dt>
						<dd>{numberFormat.format(regionalProduction.moscow)} тыс. т</dd>
					</div>
					<div>
						<dt>Московская область</dt>
						<dd>{numberFormat.format(regionalProduction.oblast)} тыс. т</dd>
					</div>
				</dl>
				<a
					href={regionalProduction.url}
					rel="noreferrer noopener"
					target="_blank"
				>
					Данные Росстата
				</a>
			</div>
			<div className={styles.workspace}>
				<PriceChart />
				<DeliveryCalculator
					offers={offers}
					onOfferChange={onOfferChange}
					region={region}
					selectedKey={selectedKey}
				/>
			</div>
		</section>
	);
}
