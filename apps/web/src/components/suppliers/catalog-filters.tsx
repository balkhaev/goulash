"use client";

import {
	categories,
	regions,
	type SupplierFilters,
} from "@goulash/api/suppliers/model";
import { Cherry, ChevronDown, Layers3, MapPin, Wheat } from "lucide-react";
import { type ChangeEvent, useCallback } from "react";

import styles from "./catalog.module.css";

const categoriesInOrder = ["flour", "yeast", "fillings"] as const;
const regionsInOrder = ["moscow", "oblast"] as const;
const categoryIcons = { fillings: Cherry, flour: Wheat, yeast: Layers3 };

export function CatalogFilters({
	filters,
	onChange,
}: {
	filters: SupplierFilters;
	onChange: (filters: SupplierFilters) => void;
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
		(event: ChangeEvent<HTMLSelectElement>) => {
			const region = regionsInOrder.find(
				(option) => option === event.currentTarget.value
			);
			if (region) {
				onChange({ ...filters, region });
			}
		},
		[filters, onChange]
	);

	return (
		<section aria-label="Фильтры каталога" className={styles.filters}>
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
			<label className={styles.regionLabel} htmlFor="supplier-region">
				<span className={styles.filterLabel}>Регион доставки</span>
				<span className={styles.regionControl}>
					<MapPin aria-hidden="true" className={styles.regionPin} size={17} />
					<select
						className={styles.regionSelect}
						id="supplier-region"
						name="region"
						onChange={changeRegion}
						value={filters.region}
					>
						{regionsInOrder.map((region) => (
							<option key={region} value={region}>
								{regions[region]}
							</option>
						))}
					</select>
					<ChevronDown
						aria-hidden="true"
						className={styles.regionChevron}
						size={16}
					/>
				</span>
			</label>
		</section>
	);
}
