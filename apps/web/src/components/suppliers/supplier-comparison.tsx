"use client";

import {
	fields,
	regions,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { ArrowLeftRight, ArrowUpRight, X } from "lucide-react";
import { useCallback } from "react";

import styles from "./comparison.module.css";
import directory from "./directory.module.css";
import { SupplierFact, SupplierStatus } from "./supplier-card";

const comparisonFields: SupplierField[] = [
	"price",
	"availability",
	"packaging",
	"minimum",
	"delivery",
	"assortment",
	"contact",
	"city",
	"address",
	"website",
	"documents",
];

function SupplierColumn({
	supplier,
	onRemove,
}: {
	supplier: Supplier;
	onRemove: (supplier: Supplier) => void;
}) {
	const remove = useCallback(() => onRemove(supplier), [onRemove, supplier]);

	return (
		<th className={styles.supplierColumn} scope="col">
			<div className={styles.supplierCell}>
				<a
					className={styles.supplierLink}
					href={supplier.url}
					rel="noreferrer noopener"
					target="_blank"
				>
					{supplier.name} <ArrowUpRight aria-hidden="true" size={14} />
				</a>
				<Button
					aria-label={`Убрать из сравнения: ${supplier.name}`}
					className={styles.remove}
					onClick={remove}
					size="icon"
					variant="ghost"
				>
					<X aria-hidden="true" />
				</Button>
			</div>
			<SupplierStatus supplier={supplier} />
			{supplier.region ? (
				<p className={styles.supplierRegion}>{regions[supplier.region]}</p>
			) : null}
		</th>
	);
}

export function SupplierComparison({
	suppliers,
	onRemove,
}: {
	suppliers: Supplier[];
	onRemove: (supplier: Supplier) => void;
}) {
	const visibleFields = comparisonFields.filter(
		(field) =>
			(field !== "address" && field !== "website") ||
			suppliers.some((supplier) => supplier.facts[field])
	);
	return (
		<section
			aria-labelledby="comparison-heading"
			className={styles.comparison}
			id="comparison"
		>
			<div className={styles.heading}>
				<h2 className={directory.displayTitle} id="comparison-heading">
					Сравнение поставщиков
				</h2>
				<p>Откройте значение в таблице, чтобы сверить его с источником.</p>
			</div>
			{suppliers.length > 1 && (
				<p className={styles.scrollHint}>
					<ArrowLeftRight aria-hidden="true" size={16} /> Прокрутите таблицу,
					чтобы увидеть всех поставщиков
				</p>
			)}
			<section
				aria-label="Таблица сравнения"
				className={styles.tableFrame}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need a focus target for horizontal table scrolling.
				tabIndex={0}
			>
				<table className={styles.table}>
					<thead>
						<tr>
							<th className={styles.corner} scope="col">
								Условия
							</th>
							{suppliers.map((supplier) => (
								<SupplierColumn
									key={supplier.id}
									onRemove={onRemove}
									supplier={supplier}
								/>
							))}
						</tr>
					</thead>
					<tbody>
						{visibleFields.map((field) => (
							<tr className={styles.row} key={field}>
								<th className={styles.rowLabel} scope="row">
									{fields[field]}
								</th>
								{suppliers.map((supplier) => (
									<td className={styles.cell} key={supplier.id}>
										<SupplierFact field={field} supplier={supplier} />
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</section>
		</section>
	);
}
