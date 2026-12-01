"use client";

import type { Supplier, SupplierFilters } from "@goulash/api/suppliers/model";
import { type ReactNode, useCallback, useState } from "react";

import { CatalogFilters } from "./catalog-filters";
import { CatalogResults } from "./catalog-results";
import { comparisonKey } from "./comparison-key";
import styles from "./directory.module.css";
import { DirectoryHeader, type DirectoryView } from "./directory-header";
import { PurchaseForecast } from "./purchase-forecast";
import { SavedSuppliers } from "./saved-suppliers";
import { SupplierComparison } from "./supplier-comparison";
import type { ComparisonSelection } from "./supplier-grid";
import { useSupplierWorkspace } from "./supplier-workspace";

const compareLimit = 3;

export function SupplierDirectory({
	children,
	initialFilters,
	initialSuppliers,
}: {
	children: ReactNode;
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
}) {
	const [filters, setFilters] = useState(initialFilters);
	const [query, setQuery] = useState("");
	const [view, setView] = useState<DirectoryView>("catalog");
	const [compared, setCompared] = useState<Supplier[]>([]);
	const workspace = useSupplierWorkspace();
	const saved = Object.values(workspace.saved);
	const savedView = view === "saved";

	const showCatalog = useCallback(() => {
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
				<div hidden={view !== "catalog"}>
					{children}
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
				<PurchaseForecast
					filters={filters}
					initialFilters={initialFilters}
					initialSuppliers={initialSuppliers}
					key={filters.category}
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
