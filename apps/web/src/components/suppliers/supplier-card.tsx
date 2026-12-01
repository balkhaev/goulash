"use client";

import type { Supplier, SupplierField } from "@goulash/api/suppliers/model";

import {
	type CompareButtonState,
	SupplierBookmark,
	SupplierCompare,
	SupplierSourceLink,
} from "./supplier-actions";
import styles from "./supplier-card.module.css";
import { SupplierDetails } from "./supplier-details";
import {
	FactRows,
	OfferOverview,
	SupplierFact,
	SupplierStatus,
} from "./supplier-facts";

const terms: SupplierField[] = ["packaging", "minimum", "delivery", "contact"];
const mapTerms: SupplierField[] = ["city", "address", "contact"];

export interface SupplierEntryProps {
	compareState: CompareButtonState;
	note: string;
	onCompare: (supplier: Supplier) => void;
	saved: boolean;
	supplier: Supplier;
}

export function SupplierCard({
	supplier,
	note,
	saved,
	compareState,
	onCompare,
}: SupplierEntryProps) {
	const fromMap = supplier.source === "osm";
	const names = fromMap
		? mapTerms.filter((field) => supplier.facts[field])
		: terms;

	return (
		<article
			className={styles.card}
			data-selected={compareState === "selected"}
		>
			<header className={styles.cardHeader}>
				<div className={styles.statusRow}>
					<SupplierStatus supplier={supplier} />
					<SupplierBookmark saved={saved} supplier={supplier} />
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
				<SupplierSourceLink supplier={supplier} />
				<SupplierCompare
					onCompare={onCompare}
					state={compareState}
					supplier={supplier}
				/>
			</footer>
		</article>
	);
}
