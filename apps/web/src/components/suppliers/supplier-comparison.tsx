"use client";

import {
	fields,
	regions,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { ArrowLeftRight, ArrowUpRight, Columns3, X } from "lucide-react";
import { useCallback, useId, useRef } from "react";
import styles from "./comparison.module.css";
import { comparisonKey } from "./comparison-key";
import directory from "./directory.module.css";
import { SupplierFact, SupplierStatus } from "./supplier-facts";

const comparisonFields: SupplierField[] = [
	"price",
	"availability",
	"packaging",
	"minimum",
	"delivery",
	"contact",
	"assortment",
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

function ComparisonTable({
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
								key={comparisonKey(supplier)}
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
								<td className={styles.cell} key={comparisonKey(supplier)}>
									<SupplierFact field={field} supplier={supplier} />
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
}

export function SupplierComparison({
	suppliers,
	limit,
	onRemove,
}: {
	suppliers: Supplier[];
	limit: number;
	onRemove: (supplier: Supplier) => void;
}) {
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const closeButton = useRef<HTMLButtonElement>(null);
	const open = useCallback(() => {
		dialog.current?.showModal();
	}, []);
	const remove = useCallback(
		(supplier: Supplier) => {
			closeButton.current?.focus();
			onRemove(supplier);
		},
		[onRemove]
	);
	const restoreFocus = useCallback(() => {
		if (suppliers.length === 0) {
			document
				.getElementById("directory-content")
				?.focus({ preventScroll: true });
		}
	}, [suppliers.length]);

	return (
		<>
			{suppliers.length > 0 && (
				<aside aria-label="Выбрано для сравнения" className={styles.tray}>
					<div className={styles.trayInner}>
						<div className={styles.traySelection}>
							<p>
								<strong>
									Выбрано {suppliers.length} из {limit}
								</strong>
							</p>
							<p className={styles.trayNames}>
								{suppliers.map(({ name }) => name).join(" · ")}
							</p>
						</div>
						<Button
							aria-haspopup="dialog"
							className={styles.openButton}
							onClick={open}
						>
							<Columns3 aria-hidden="true" data-icon="inline-start" /> Сравнить
						</Button>
					</div>
				</aside>
			)}
			<dialog
				aria-labelledby={titleId}
				className={styles.dialog}
				onClose={restoreFocus}
				ref={dialog}
			>
				<div className={styles.dialogInner}>
					<div className={styles.heading}>
						<div>
							<h2 className={directory.displayTitle} id={titleId}>
								Сравнение поставщиков
							</h2>
							{suppliers.length > 0 ? (
								<p>Откройте значение, чтобы посмотреть его источник.</p>
							) : null}
						</div>
						<form method="dialog">
							<Button
								aria-label="Закрыть сравнение"
								className={styles.close}
								ref={closeButton}
								size="icon"
								type="submit"
								variant="ghost"
							>
								<X aria-hidden="true" />
							</Button>
						</form>
					</div>
					{suppliers.length > 0 ? (
						<>
							{suppliers.length > 1 && (
								<p className={styles.scrollHint}>
									<ArrowLeftRight aria-hidden="true" size={16} /> Прокрутите
									таблицу, чтобы увидеть всех поставщиков
								</p>
							)}
							<ComparisonTable onRemove={remove} suppliers={suppliers} />
						</>
					) : (
						<p className={styles.empty}>
							Выберите поставщиков в каталоге или подборке.
						</p>
					)}
				</div>
			</dialog>
		</>
	);
}
