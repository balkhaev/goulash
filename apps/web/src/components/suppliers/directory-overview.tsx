import { categories, type SupplierFilters } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { ArrowRight, Cherry, Layers3, Wheat } from "lucide-react";
import { useCallback, useState } from "react";

import { CatalogIntro } from "./catalog-intro";
import { CatalogRegion } from "./catalog-region";
import directory from "./directory.module.css";
import { type PurchaseOffer, purchaseOfferKey } from "./market/delivery-model";
import { MarketAnalysis } from "./market/market-analysis";
import styles from "./overview.module.css";
import type { RecommendedOffer } from "./recommended-offers";
import { SupplierFact, SupplierStatus } from "./supplier-facts";

const categoryIcons = { fillings: Cherry, flour: Wheat, yeast: Layers3 };

function RecommendedCard({
	offer: { category, product, reason, supplier },
	onCalculate,
	onCategory,
}: {
	offer: RecommendedOffer;
	onCalculate: (key: string) => void;
	onCategory: (category: SupplierFilters["category"]) => void;
}) {
	const Icon = categoryIcons[category];
	const { label } = categories[category];
	const openCategory = useCallback(
		() => onCategory(category),
		[onCategory, category]
	);
	const calculate = useCallback(() => {
		onCalculate(purchaseOfferKey(category, supplier));
		const calculator = document.getElementById("delivery-calculator");
		calculator?.focus({ preventScroll: true });
		calculator?.scrollIntoView({ block: "start" });
	}, [category, onCalculate, supplier]);

	return (
		<article className={styles.offer}>
			<div className={styles.category}>
				<Icon aria-hidden="true" size={18} /> {label}
			</div>
			<h3 className={styles.product}>{product}</h3>
			<p className={styles.supplier}>{supplier.name}</p>
			<p className={styles.reason}>{reason}</p>
			<dl className={styles.facts}>
				<div>
					<dt className="sr-only">Цена по данным поставщика</dt>
					<dd className={styles.price}>
						<SupplierFact field="price" supplier={supplier} />
					</dd>
				</div>
				<div>
					<dt className="sr-only">Наличие</dt>
					<dd>
						<SupplierFact field="availability" supplier={supplier} />
					</dd>
				</div>
				<div>
					<dt>Доставка</dt>
					<dd>
						<SupplierFact field="delivery" supplier={supplier} />
					</dd>
				</div>
			</dl>
			<div className={styles.footer}>
				<SupplierStatus supplier={supplier} />
				<Button
					aria-label={`Рассчитать с доставкой: ${product}`}
					className={styles.calculate}
					onClick={calculate}
					variant="ghost"
				>
					Рассчитать
				</Button>
				<Button
					aria-label={`В каталог, категория «${label}»`}
					className={directory.action}
					onClick={openCategory}
					variant="outline"
				>
					В каталог <ArrowRight aria-hidden="true" data-icon="inline-end" />
				</Button>
			</div>
		</article>
	);
}

export function DirectoryOverview({
	offers,
	onCatalog,
	onCategory,
	onRegion,
	purchaseOffers,
	region,
}: {
	offers: RecommendedOffer[];
	onCatalog: () => void;
	onCategory: (category: SupplierFilters["category"]) => void;
	onRegion: (region: SupplierFilters["region"]) => void;
	purchaseOffers: PurchaseOffer[];
	region: SupplierFilters["region"];
}) {
	const first = offers.find(({ category }) => category === "flour");
	const [selectedKey, setSelectedKey] = useState(
		first ? purchaseOfferKey(first.category, first.supplier) : ""
	);
	return (
		<>
			<CatalogIntro onCatalog={onCatalog} />
			<section
				aria-labelledby="recommended-heading"
				className={styles.overview}
			>
				<div className={styles.heading}>
					<div>
						<h2 className={directory.displayTitle} id="recommended-heading">
							Рекомендуемые товары
						</h2>
						<p>
							По одной позиции с известной ценой и наличием по данным
							поставщика.
						</p>
					</div>
					<CatalogRegion
						id="overview-region"
						onChange={onRegion}
						region={region}
					/>
				</div>
				<div className={styles.offers}>
					{offers.map((offer) => (
						<RecommendedCard
							key={offer.category}
							offer={offer}
							onCalculate={setSelectedKey}
							onCategory={onCategory}
						/>
					))}
				</div>
			</section>
			<MarketAnalysis
				offers={purchaseOffers}
				onOfferChange={setSelectedKey}
				region={region}
				selectedKey={selectedKey}
			/>
		</>
	);
}
