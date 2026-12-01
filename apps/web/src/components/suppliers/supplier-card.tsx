"use client";

import {
	fields,
	regions,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { Textarea } from "@goulash/ui/components/textarea";
import {
	ArrowUpRight,
	Bookmark,
	Check,
	ChevronDown,
	CircleHelp,
	Columns3,
	ExternalLink,
	MapPin,
	ShieldCheck,
} from "lucide-react";
import { type ChangeEvent, useCallback, useId } from "react";

import styles from "./supplier-card.module.css";
import { saveNote, toggleSaved } from "./supplier-workspace";

const summaryFields: SupplierField[] = [
	"price",
	"availability",
	"packaging",
	"minimum",
	"delivery",
];
const mapSummaryFields: SupplierField[] = ["city", "address"];
const supplierDetailFields: SupplierField[] = ["contact", "city", "documents"];
const mapDetailFields: SupplierField[] = ["contact", "website"];
const unknown = "Уточнить у поставщика";

export function SupplierFact({
	supplier,
	field,
}: {
	supplier: Supplier;
	field: SupplierField;
}) {
	const fact = supplier.facts[field];

	if (!fact) {
		const missing = field === "availability" ? "Остаток уточнить" : unknown;
		return <span className={styles.unknown}>{missing}</span>;
	}

	return (
		<a
			className={styles.factValue}
			href={fact.url}
			rel="noreferrer noopener"
			target="_blank"
		>
			{fact.value}
			{"\u202f"}
			<ExternalLink aria-hidden="true" size={12} />
		</a>
	);
}

function FactList({
	supplier,
	names,
}: {
	supplier: Supplier;
	names: SupplierField[];
}) {
	return (
		<dl className={styles.facts}>
			{names.map((field) => (
				<div className={styles.factRow} key={field}>
					<dt className={styles.factLabel}>{fields[field]}</dt>
					<dd className={styles.factDescription}>
						<SupplierFact field={field} supplier={supplier} />
					</dd>
				</div>
			))}
		</dl>
	);
}

export function SupplierStatus({ supplier }: { supplier: Supplier }) {
	if (supplier.source === "osm") {
		return (
			<a
				className={styles.status}
				data-kind="map"
				href="https://www.openstreetmap.org/copyright"
				rel="noreferrer noopener"
				target="_blank"
			>
				<MapPin aria-hidden="true" size={13} /> © OpenStreetMap contributors
			</a>
		);
	}
	if (supplier.status === "verified") {
		return (
			<span className={styles.status} data-kind="verified">
				<ShieldCheck aria-hidden="true" size={14} />
				<span>
					Сверено{" "}
					<time dateTime={supplier.checkedAt}>
						{supplier.checkedAt.split("-").reverse().join(".")}
					</time>
				</span>
			</span>
		);
	}
	return (
		<span className={styles.status}>
			<CircleHelp aria-hidden="true" size={14} /> Требует проверки
		</span>
	);
}

function SupplierDetails({
	supplier,
	note,
}: {
	supplier: Supplier;
	note: string;
}) {
	const noteId = useId();
	const fromMap = supplier.source === "osm";
	const day = supplier.checkedAt.split("-").reverse().join(".");
	const changeNote = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) =>
			saveNote(supplier.id, event.currentTarget.value),
		[supplier.id]
	);

	return (
		<details className={styles.details}>
			<summary className={styles.detailsSummary}>
				Контакты и заметка{" "}
				<ChevronDown
					aria-hidden="true"
					className={styles.detailChevron}
					size={16}
				/>
			</summary>
			<div className={styles.detailContent}>
				<FactList
					names={fromMap ? mapDetailFields : supplierDetailFields}
					supplier={supplier}
				/>
				<label className={styles.noteLabel} htmlFor={noteId}>
					Заметка
				</label>
				<Textarea
					className={styles.note}
					id={noteId}
					maxLength={500}
					onChange={changeNote}
					placeholder="Что уточнить при звонке?"
					value={note}
				/>
				<p className={styles.checkedDate}>
					{supplier.status === "verified" ? "Сверено" : "Получено"}{" "}
					<time dateTime={supplier.checkedAt}>{day}</time>
					{supplier.region ? ` · ${regions[supplier.region]}` : ""}
				</p>
			</div>
		</details>
	);
}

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
	const visibleSummary = fromMap
		? mapSummaryFields.filter((field) => supplier.facts[field])
		: summaryFields;

	return (
		<article className={styles.card} data-selected={selected}>
			<div className={styles.cardHeader}>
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
			</div>
			<div className={styles.cardBody}>
				{visibleSummary.length > 0 && (
					<FactList names={visibleSummary} supplier={supplier} />
				)}
				<SupplierDetails note={note} supplier={supplier} />
			</div>
			<footer className={styles.cardFooter}>
				<a
					className={styles.sourceLink}
					href={supplier.url}
					rel="noreferrer noopener"
					target="_blank"
				>
					{fromMap ? "На карте" : "На сайт"}{" "}
					<ArrowUpRight aria-hidden="true" size={16} />
				</a>
				<Button
					aria-label={`Сравнить: ${supplier.name}`}
					aria-pressed={selected}
					className={styles.compare}
					disabled={compareState === "limit"}
					onClick={toggleComparison}
					variant="outline"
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
