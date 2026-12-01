"use client";

import type { Supplier, SupplierFilters } from "@goulash/api/suppliers/model";
import { useCallback, useEffect, useRef, useState } from "react";

import { CatalogFilters } from "./catalog-filters";
import { CatalogResults } from "./catalog-results";
import { comparisonKey } from "./comparison-key";
import styles from "./directory.module.css";
import { DirectoryHeader, type DirectoryView } from "./directory-header";
import { DirectoryOverview } from "./directory-overview";
import type { PurchaseOffer } from "./market/delivery-model";
import { PurchaseForecast } from "./purchase-forecast";
import type { RecommendedOffer } from "./recommended-offers";
import { SavedSuppliers } from "./saved-suppliers";
import { SupplierComparison } from "./supplier-comparison";
import type { ComparisonSelection } from "./supplier-grid";
import { useSupplierWorkspace } from "./supplier-workspace";

const compareLimit = 3;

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
	const [catalogOpened, setCatalogOpened] = useState(false);
	const [compared, setCompared] = useState<Supplier[]>([]);
	const catalogHeading = useRef<HTMLHeadingElement>(null);
	const workspace = useSupplierWorkspace();
	const saved = Object.values(workspace.saved);
	const savedView = view === "saved";

	const showOverview = useCallback(() => {
		setView("overview");
		window.scrollTo(0, 0);
	}, []);
	const showCatalog = useCallback(() => {
		setCatalogOpened(true);
		setView("catalog");
		window.scrollTo(0, 0);
	}, []);
	const showSaved = useCallback(() => {
		setView("saved");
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
			}
			setFilters(next);
		},
		[filters.category]
	);
	const openCategory = useCallback(
		(category: SupplierFilters["category"]) => {
			setQuery("");
			setFilters((current) => ({ ...current, category }));
			showCatalog();
		},
		[showCatalog]
	);
	const changeRegion = useCallback((region: SupplierFilters["region"]) => {
		setFilters((current) => ({ ...current, region }));
	}, []);

	useEffect(() => {
		if (view === "catalog") {
			catalogHeading.current?.focus({ preventScroll: true });
		}
	}, [view]);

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
				onSaved={showSaved}
				savedCount={saved.length}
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
						offers={recommendations[filters.region]}
						onCatalog={showCatalog}
						onCategory={openCategory}
						onRegion={changeRegion}
						purchaseOffers={purchaseOffers[filters.region]}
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
							query={query}
							workspace={workspace}
						/>
					</div>
				) : null}
				<PurchaseForecast
					filters={filters}
					initialFilters={initialFilters}
					initialSuppliers={initialSuppliers}
					onFilters={changeFilters}
					visible={view === "forecast"}
				/>
				{savedView ? (
					<SavedSuppliers
						comparison={comparison}
						onCatalog={showCatalog}
						suppliers={saved}
						workspace={workspace}
					/>
				) : null}
			</main>
			<SupplierComparison
				limit={compareLimit}
				onRemove={toggleCompare}
				suppliers={compared}
			/>
		</div>
	);
}
