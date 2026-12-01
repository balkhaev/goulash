"use client";

import type { Supplier, SupplierField } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { ArrowUpRight, Bookmark, Check, Columns3 } from "lucide-react";
import { useCallback } from "react";

import styles from "./supplier-card.module.css";
import { SupplierDetails } from "./supplier-details";
import {
	FactRows,
	OfferOverview,
	SupplierFact,
	SupplierStatus,
} from "./supplier-facts";
import { toggleSaved } from "./supplier-workspace";

const terms: SupplierField[] = ["packaging", "minimum", "delivery", "contact"];
const mapTerms: SupplierField[] = ["city", "address", "contact"];

export type CompareButtonState = "available" | "selected" | "limit";

export function SupplierCard({
	supplier,
	note,
	saved,
	compareState,
	onCompare,
}: {
	supplier: Supplier;
	note: string;
	saved: boolean;
	compareState: CompareButtonState;
	onCompare: (supplier: Supplier) => void;
}) {
	const fromMap = supplier.source === "osm";
	const save = useCallback(() => toggleSaved(supplier), [supplier]);
	const toggleComparison = useCallback(
		() => onCompare(supplier),
		[onCompare, supplier]
	);
	const bookmarkLabel = saved
		? `Убрать из подборки: ${supplier.name}`
		: `В подборку: ${supplier.name}`;
	const selected = compareState === "selected";
	const names = fromMap
		? mapTerms.filter((field) => supplier.facts[field])
		: terms;

	return (
		<article className={styles.card} data-selected={selected}>
			<header className={styles.cardHeader}>
				<div className={styles.statusRow}>
					<SupplierStatus supplier={supplier} />
					<Button
						aria-label={bookmarkLabel}
						aria-pressed={saved}
						className={styles.bookmark}
						onClick={save}
						size="icon"
						title={bookmarkLabel}
						variant="ghost"
					>
						<Bookmark
							aria-hidden="true"
							fill={saved ? "currentColor" : "none"}
						/>
					</Button>
				</div>
				<h3 className={styles.name}>{supplier.name}</h3>
				<p className={styles.assortment}>
					{supplier.facts.assortment ? (
						<SupplierFact field="assortment" supplier={supplier} />
					) : (
						"Возможный поставщик"
					)}
				</p>
			</header>
			<div className={styles.cardBody}>
				{fromMap ? null : <OfferOverview supplier={supplier} />}
				<FactRows names={names} supplier={supplier} />
				<SupplierDetails note={note} supplier={supplier} />
			</div>
			<footer className={styles.cardFooter}>
				<a
					className={styles.sourceLink}
					href={supplier.url}
					rel="noreferrer noopener"
					target="_blank"
				>
					{fromMap ? "На карте" : "Сайт поставщика"}{" "}
					<ArrowUpRight aria-hidden="true" size={16} />
				</a>
				<Button
					aria-label={`Сравнить: ${supplier.name}`}
					aria-pressed={selected}
					className={styles.compare}
					disabled={compareState === "limit"}
					onClick={toggleComparison}
					variant={selected ? "default" : "outline"}
				>
					{selected ? (
						<Check aria-hidden="true" data-icon="inline-start" />
					) : (
						<Columns3 aria-hidden="true" data-icon="inline-start" />
					)}
					{selected ? "Выбран" : "В сравнение"}
				</Button>
			</footer>
		</article>
	);
}
