import {
	regions,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";
import { ChevronDown, MapPin } from "lucide-react";
import { type ChangeEvent, useCallback } from "react";

import styles from "./catalog.module.css";

const { options } = supplierFilters.shape.region;

export function CatalogRegion({
	id,
	onChange,
	region,
}: {
	id: string;
	onChange: (region: SupplierFilters["region"]) => void;
	region: SupplierFilters["region"];
}) {
	const changeRegion = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) => {
			const next = options.find(
				(option) => option === event.currentTarget.value
			);
			if (next) {
				onChange(next);
			}
		},
		[onChange]
	);

	return (
		<label className={styles.regionLabel} htmlFor={id}>
			<span className={styles.filterLabel}>Регион доставки</span>
			<span className={styles.regionControl}>
				<MapPin aria-hidden="true" className={styles.regionPin} size={17} />
				<select
					className={styles.regionSelect}
					id={id}
					name="region"
					onChange={changeRegion}
					value={region}
				>
					{options.map((option) => (
						<option key={option} value={option}>
							{regions[option]}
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
	);
}
