"use client";

import type { Supplier } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { ArrowUpRight, Check, Columns3 } from "lucide-react";
import { useCallback } from "react";

import styles from "./supplier-card.module.css";

export type CompareButtonState = "available" | "selected" | "limit";

export function SupplierCompare({
	onCompare,
	state,
	supplier,
}: {
	onCompare: (supplier: Supplier) => void;
	state: CompareButtonState;
	supplier: Supplier;
}) {
	const toggle = useCallback(() => onCompare(supplier), [onCompare, supplier]);
	const selected = state === "selected";
	return (
		<Button
			aria-label={`Сравнить: ${supplier.name}`}
			aria-pressed={selected}
			className={styles.compare}
			disabled={state === "limit"}
			onClick={toggle}
			variant={selected ? "default" : "outline"}
		>
			{selected ? (
				<Check aria-hidden="true" data-icon="inline-start" />
			) : (
				<Columns3 aria-hidden="true" data-icon="inline-start" />
			)}
			{selected ? "Выбран" : "В сравнение"}
		</Button>
	);
}

export function SupplierSourceLink({ supplier }: { supplier: Supplier }) {
	return (
		<a
			className={styles.sourceLink}
			href={supplier.url}
			rel="noreferrer noopener"
			target="_blank"
		>
			{supplier.source === "osm" ? "На карте" : "Сайт поставщика"}{" "}
			<ArrowUpRight aria-hidden="true" size={16} />
		</a>
	);
}
