"use client";

import type { Supplier } from "@goulash/api/suppliers/model";

import { comparisonKey } from "./comparison-key";
import styles from "./directory.module.css";
import type { CompareButtonState } from "./supplier-actions";
import { SupplierCard, type SupplierEntryProps } from "./supplier-card";
import {
	SupplierCompactEntry,
	SupplierCompactResults,
	type SupplierView,
} from "./supplier-compact";
import type { useSupplierWorkspace } from "./supplier-workspace";

export interface ComparisonSelection {
	items: Supplier[];
	limit: number;
	toggle: (supplier: Supplier) => void;
}

function compareState(
	supplier: Supplier,
	selection: ComparisonSelection
): CompareButtonState {
	const key = comparisonKey(supplier);
	if (selection.items.some((item) => comparisonKey(item) === key)) {
		return "selected";
	}
	return selection.items.length >= selection.limit ? "limit" : "available";
}

export function SupplierGrid({
	suppliers,
	comparison,
	label = "Поставщики",
	view = "cards",
	workspace,
}: {
	suppliers: Supplier[];
	comparison: ComparisonSelection;
	label?: string;
	view?: SupplierView;
	workspace: ReturnType<typeof useSupplierWorkspace>;
}) {
	const entries = suppliers.map((supplier) => {
		const props: SupplierEntryProps = {
			compareState: compareState(supplier, comparison),
			note: workspace.notes[supplier.id] ?? "",
			onCompare: comparison.toggle,
			saved: Object.hasOwn(workspace.saved, supplier.id),
			supplier,
		};
		const key = comparisonKey(supplier);
		return view === "cards" ? (
			<SupplierCard key={key} {...props} />
		) : (
			<SupplierCompactEntry key={key} view={view} {...props} />
		);
	});

	return view === "cards" ? (
		<div className={styles.grid}>{entries}</div>
	) : (
		<SupplierCompactResults label={label} view={view}>
			{entries}
		</SupplierCompactResults>
	);
}
