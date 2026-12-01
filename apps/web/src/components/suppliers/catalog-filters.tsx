"use client";

import {
	categories,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { Cherry, Layers3, Search, Wheat, X } from "lucide-react";
import { type ChangeEvent, useCallback } from "react";
import styles from "./catalog.module.css";
import { CatalogRegion } from "./catalog-region";

const categoriesInOrder = supplierFilters.shape.category.options;
const categoryIcons = { fillings: Cherry, flour: Wheat, yeast: Layers3 };

export function CatalogFilters({
	filters,
	onChange,
	query,
	onQueryChange,
}: {
	filters: SupplierFilters;
	onChange: (filters: SupplierFilters) => void;
	query: string;
	onQueryChange: (query: string) => void;
}) {
	const changeCategory = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const category = categoriesInOrder.find(
				(option) => option === event.currentTarget.value
			);
			if (category) {
				onChange({ ...filters, category });
			}
		},
		[filters, onChange]
	);

	const changeRegion = useCallback(
		(region: SupplierFilters["region"]) => onChange({ ...filters, region }),
		[filters, onChange]
	);

	const changeQuery = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			onQueryChange(event.currentTarget.value);
		},
		[onQueryChange]
	);
	const clearQuery = useCallback(() => onQueryChange(""), [onQueryChange]);

	return (
		<section
			aria-label="Фильтры каталога"
			className={styles.filters}
			id="catalog-browser"
		>
			<fieldset className={styles.filterGroup}>
				<legend className={styles.filterLabel}>Категория</legend>
				<div className={styles.categoryOptions}>
					{categoriesInOrder.map((category) => {
						const Icon = categoryIcons[category];
						return (
							<label className={styles.categoryOption} key={category}>
								<input
									checked={filters.category === category}
									className={styles.radio}
									name="category"
									onChange={changeCategory}
									type="radio"
									value={category}
								/>
								<span className={styles.categoryLabel}>
									<Icon aria-hidden="true" size={17} />{" "}
									{categories[category].label}
								</span>
							</label>
						);
					})}
				</div>
			</fieldset>
			<CatalogRegion
				id="supplier-region"
				onChange={changeRegion}
				region={filters.region}
			/>
			<div className={styles.queryGroup}>
				<label className={styles.filterLabel} htmlFor="supplier-query">
					Поиск по каталогу
				</label>
				<div className={styles.queryControl}>
					<Search aria-hidden="true" size={17} />
					<input
						autoComplete="off"
						className={styles.queryInput}
						id="supplier-query"
						maxLength={100}
						onChange={changeQuery}
						placeholder="Поставщик или товар"
						type="text"
						value={query}
					/>
					{query.length > 0 && (
						<Button
							aria-label="Очистить поиск"
							className={styles.queryClear}
							onClick={clearQuery}
							size="icon"
							variant="ghost"
						>
							<X aria-hidden="true" />
						</Button>
					)}
				</div>
			</div>
		</section>
	);
}
