"use client";

import type { Supplier, SupplierFilters } from "@goulash/api/suppliers/model";
import { useCallback, useEffect, useRef, useState } from "react";

import { CatalogFilters } from "./catalog-filters";
import { CatalogResults } from "./catalog-results";
import { comparisonKey } from "./comparison-key";
import styles from "./directory.module.css";
import { DirectoryHeader, type DirectoryView } from "./directory-header";
import { DirectoryOverview } from "./directory-overview";
import {
	DeliveryCalculator,
	type MarketQuantity,
} from "./market/delivery-calculator";
import {
	type DeliverySettings,
	emptyDeliverySettings,
	type PurchaseOffer,
	purchaseOfferKey,
} from "./market/delivery-model";
import { PurchaseForecast } from "./purchase-forecast";
import type { RecommendedOffer } from "./recommended-offers";
import { SupplierComparison } from "./supplier-comparison";
import type { ComparisonSelection } from "./supplier-grid";
import { useSupplierNotes } from "./supplier-workspace";

const compareLimit = 3;

function featuredPurchaseOffer(
	offers: PurchaseOffer[],
	featured: RecommendedOffer[],
	category: SupplierFilters["category"]
) {
	const recommended = featured.find((offer) => offer.category === category);
	const key = recommended
		? purchaseOfferKey(category, recommended.supplier)
		: "";
	return offers.find((offer) => offer.key === key);
}

export function SupplierDirectory({
	initialFilters,
	initialSuppliers,
	purchaseOffers,
	recommendations,
}: {
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
	purchaseOffers: Record<SupplierFilters["region"], PurchaseOffer[]>;
	recommendations: Record<SupplierFilters["region"], RecommendedOffer[]>;
}) {
	const [filters, setFilters] = useState(initialFilters);
	const [query, setQuery] = useState("");
	const [view, setView] = useState<DirectoryView>("overview");
	const [focusDelivery, setFocusDelivery] = useState(false);
	const [catalogOpened, setCatalogOpened] = useState(false);
	const [compared, setCompared] = useState<Supplier[]>([]);
	const [marketKey, setMarketKey] = useState("");
	const [quantity, setQuantity] = useState<MarketQuantity>("");
	const [forecastPrice, setForecastPrice] = useState("");
	const [deliveryByOffer, setDeliveryByOffer] = useState<
		Record<string, DeliverySettings>
	>({});
	const catalogHeading = useRef<HTMLHeadingElement>(null);
	const notes = useSupplierNotes();
	const offers = purchaseOffers[filters.region];
	const featured = recommendations[filters.region];
	const selectedMarketOffer =
		offers.find(({ key }) => key === marketKey) ??
		featuredPurchaseOffer(offers, featured, "flour") ??
		offers[0];
	const selectedForecastOffer = offers.find(
		({ category, key }) =>
			category === filters.category && key === forecastPrice
	);
	const marketScope = selectedMarketOffer
		? `${filters.region}:${selectedMarketOffer.key}`
		: "";
	const forecastScope = selectedForecastOffer
		? `${filters.region}:${selectedForecastOffer.key}`
		: "";

	const showOverview = useCallback(() => {
		setFocusDelivery(false);
		setView("overview");
		window.scrollTo(0, 0);
	}, []);
	const showCatalog = useCallback(() => {
		setCatalogOpened(true);
		setView("catalog");
		window.scrollTo(0, 0);
	}, []);
	const showForecast = useCallback(() => {
		setView("forecast");
		window.scrollTo(0, 0);
	}, []);
	const changeFilters = useCallback(
		(next: SupplierFilters) => {
			if (next.category !== filters.category) {
				setQuery("");
				setForecastPrice("");
			}
			if (next.region !== filters.region) {
				setForecastPrice((price) => (price === "snapshot" ? "" : price));
			}
			setFilters(next);
		},
		[filters]
	);
	const openCategory = useCallback(
		(category: SupplierFilters["category"]) => {
			setQuery("");
			changeFilters({ ...filters, category });
			showCatalog();
		},
		[changeFilters, filters, showCatalog]
	);
	const changeRegion = useCallback(
		(region: SupplierFilters["region"]) =>
			changeFilters({ ...filters, region }),
		[changeFilters, filters]
	);
	const changeMarketOffer = useCallback(
		(key: string) => {
			setMarketKey(key);
			if (
				selectedForecastOffer &&
				offers.some(
					(offer) => offer.key === key && offer.category === filters.category
				)
			) {
				setForecastPrice(key);
			}
		},
		[filters.category, offers, selectedForecastOffer]
	);
	const changeForecastPrice = useCallback(
		(key: string) => {
			setForecastPrice(key);
			if (offers.some((offer) => offer.key === key)) {
				setMarketKey(key);
			}
		},
		[offers]
	);
	const useMarketOffer = useCallback(() => {
		if (selectedMarketOffer) {
			changeFilters({ ...filters, category: selectedMarketOffer.category });
			changeForecastPrice(selectedMarketOffer.key);
			showForecast();
		}
	}, [
		changeFilters,
		changeForecastPrice,
		filters,
		selectedMarketOffer,
		showForecast,
	]);
	const openDelivery = useCallback(
		(needKg: number) => {
			const offer =
				selectedForecastOffer ??
				(selectedMarketOffer?.category === filters.category
					? selectedMarketOffer
					: undefined) ??
				featuredPurchaseOffer(offers, featured, filters.category) ??
				offers.find(({ category }) => category === filters.category);
			if (offer) {
				setMarketKey(offer.key);
			}
			setQuantity({ category: filters.category, needKg });
			setFocusDelivery(true);
			setView("overview");
		},
		[
			featured,
			filters.category,
			offers,
			selectedForecastOffer,
			selectedMarketOffer,
		]
	);
	const changeDelivery = useCallback(
		(settings: DeliverySettings) => {
			setDeliveryByOffer((current) => ({
				...current,
				[marketScope]: settings,
			}));
		},
		[marketScope]
	);

	useEffect(() => {
		if (view === "catalog") {
			catalogHeading.current?.focus({ preventScroll: true });
		}
		if (view === "overview" && focusDelivery) {
			const calculator = document.getElementById("delivery-calculator");
			calculator?.focus({ preventScroll: true });
			calculator?.scrollIntoView({ block: "start" });
		}
	}, [focusDelivery, view]);

	const toggleCompare = useCallback((supplier: Supplier) => {
		const key = comparisonKey(supplier);
		setCompared((previous) => {
			if (previous.some((item) => comparisonKey(item) === key)) {
				return previous.filter((item) => comparisonKey(item) !== key);
			}
			return previous.length < compareLimit
				? [...previous, supplier]
				: previous;
		});
	}, []);
	const comparison: ComparisonSelection = {
		items: compared,
		limit: compareLimit,
		toggle: toggleCompare,
	};

	return (
		<div className={styles.directory}>
			<a className={styles.skipLink} href="#directory-content">
				Перейти к содержимому
			</a>
			<DirectoryHeader
				onCatalog={showCatalog}
				onForecast={showForecast}
				onOverview={showOverview}
				view={view}
			/>
			<main
				className={styles.content}
				data-comparing={compared.length > 0}
				id="directory-content"
				tabIndex={-1}
			>
				{view === "overview" ? (
					<DirectoryOverview
						calculator={
							<DeliveryCalculator
								delivery={deliveryByOffer[marketScope] ?? emptyDeliverySettings}
								offers={offers}
								onDeliveryChange={changeDelivery}
								onOfferChange={changeMarketOffer}
								onQuantityChange={setQuantity}
								onUseOffer={useMarketOffer}
								quantity={quantity}
								region={filters.region}
								selected={selectedMarketOffer}
							/>
						}
						marketCategory={selectedMarketOffer?.category}
						offers={featured}
						onCalculate={changeMarketOffer}
						onCatalog={showCatalog}
						onCategory={openCategory}
						onRegion={changeRegion}
						region={filters.region}
					/>
				) : null}
				{catalogOpened ? (
					<div hidden={view !== "catalog"}>
						<h1
							className={styles.displayTitle}
							ref={catalogHeading}
							tabIndex={-1}
						>
							Каталог поставщиков
						</h1>
						<CatalogFilters
							filters={filters}
							onChange={changeFilters}
							onQueryChange={setQuery}
							query={query}
						/>
						<CatalogResults
							comparison={comparison}
							filters={filters}
							initialFilters={initialFilters}
							initialSuppliers={initialSuppliers}
							notes={notes}
							query={query}
						/>
					</div>
				) : null}
				<PurchaseForecast
					delivery={deliveryByOffer[forecastScope] ?? emptyDeliverySettings}
					filters={filters}
					offers={offers}
					onDelivery={openDelivery}
					onFilters={changeFilters}
					onPriceChange={changeForecastPrice}
					selectedPrice={forecastPrice}
					visible={view === "forecast"}
				/>
			</main>
			<SupplierComparison
				limit={compareLimit}
				onRemove={toggleCompare}
				suppliers={compared}
			/>
		</div>
	);
}
