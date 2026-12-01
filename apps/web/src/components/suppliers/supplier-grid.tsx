"use client";

import type { Supplier } from "@goulash/api/suppliers/model";

import { comparisonKey } from "./comparison-key";
import styles from "./directory.module.css";
import { type CompareButtonState, SupplierCard } from "./supplier-card";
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
	workspace,
}: {
	suppliers: Supplier[];
	comparison: ComparisonSelection;
	workspace: ReturnType<typeof useSupplierWorkspace>;
}) {
	return (
		<div className={styles.grid}>
			{suppliers.map((supplier) => (
				<SupplierCard
					compareState={compareState(supplier, comparison)}
					key={supplier.id}
					note={workspace.notes[supplier.id] ?? ""}
					onCompare={comparison.toggle}
					saved={Object.hasOwn(workspace.saved, supplier.id)}
					supplier={supplier}
				/>
			))}
		</div>
	);
}
