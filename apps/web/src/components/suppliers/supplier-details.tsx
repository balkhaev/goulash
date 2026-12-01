"use client";

import {
	regions,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { Textarea } from "@goulash/ui/components/textarea";
import { ChevronDown, NotebookPen } from "lucide-react";
import { type ChangeEvent, useCallback, useId } from "react";

import styles from "./supplier-card.module.css";
import { FactRows } from "./supplier-facts";
import { saveNote } from "./supplier-workspace";

const supplierFields: SupplierField[] = ["city", "documents"];
const mapFields: SupplierField[] = ["website"];

export function SupplierDetails({
	extraFields,
	supplier,
	note,
}: {
	extraFields?: SupplierField[];
	supplier: Supplier;
	note: string;
}) {
	const noteId = useId();
	const names =
		supplier.source === "osm"
			? mapFields.filter((field) => supplier.facts[field])
			: supplierFields;
	const onNote = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) =>
			saveNote(supplier.id, event.currentTarget.value),
		[supplier.id]
	);

	return (
		<details className={styles.details}>
			<summary className={styles.detailsSummary}>
				<NotebookPen aria-hidden="true" size={15} />
				<span>Подробности и заметка</span>
				<ChevronDown
					aria-hidden="true"
					className={styles.detailChevron}
					size={16}
				/>
			</summary>
			<div className={styles.detailContent}>
				<FactRows
					names={extraFields ? [...extraFields, ...names] : names}
					supplier={supplier}
				/>
				<label className={styles.noteLabel} htmlFor={noteId}>
					Моя заметка
				</label>
				<Textarea
					className={styles.note}
					id={noteId}
					maxLength={500}
					onChange={onNote}
					placeholder="Что уточнить при звонке?"
					value={note}
				/>
				{supplier.status === "lead" ? (
					<p className={styles.checkedDate}>
						Данные получены{" "}
						<time dateTime={supplier.checkedAt}>
							{supplier.checkedAt.split("-").reverse().join(".")}
						</time>
					</p>
				) : null}
				{supplier.region ? (
					<p className={styles.checkedDate}>
						Регион подбора · {regions[supplier.region]}
					</p>
				) : null}
			</div>
		</details>
	);
}
