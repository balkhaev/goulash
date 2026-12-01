"use client";

import {
	fieldNames,
	fields,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { Textarea } from "@goulash/ui/components/textarea";
import {
	Bookmark,
	Check,
	ChevronDown,
	ExternalLink,
	Plus,
	Search,
	Store,
	X,
} from "lucide-react";
import { type ChangeEvent, useCallback, useId } from "react";

import styles from "./supplier-directory.module.css";
import { saveNote, toggleSaved } from "./supplier-workspace";

const summaryFields: SupplierField[] = ["delivery", "minimum", "price"];
const unknown = "Уточнить у поставщика";

function Fact({
	supplier,
	field,
}: {
	supplier: Supplier;
	field: SupplierField;
}) {
	const fact = supplier.facts[field];
	if (!fact) {
		return <span className={styles.unknown}>{unknown}</span>;
	}
	return (
		<a
			className={styles.fact}
			href={fact.url}
			rel="noreferrer noopener"
			target="_blank"
		>
			{fact.value} <ExternalLink aria-hidden="true" size={12} />
		</a>
	);
}

function checked(date: string) {
	return date.split("-").reverse().join(".");
}

export function SupplierCard({
	supplier,
	compared,
	compareFull,
	saved,
	note,
	onCompare,
}: {
	supplier: Supplier;
	compared: boolean;
	compareFull: boolean;
	saved: boolean;
	note: string;
	onCompare: (supplier: Supplier) => void;
}) {
	const verified = supplier.status === "verified";
	const fromMap = supplier.source === "osm";
	const reviewStatus = verified ? "Источник проверен" : "Требует проверки";
	const noteId = useId();
	const onSave = useCallback(() => toggleSaved(supplier), [supplier]);
	const onSelect = useCallback(
		() => onCompare(supplier),
		[onCompare, supplier]
	);
	const onNoteChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) =>
			saveNote(supplier.id, event.currentTarget.value),
		[supplier.id]
	);
	return (
		<article className={styles.card}>
			<div className={styles.cardMeta}>
				<span className={styles.status} data-verified={verified}>
					{verified ? (
						<Check aria-hidden="true" size={13} />
					) : (
						<Search aria-hidden="true" size={13} />
					)}
					{fromMap ? (
						<a
							href="https://www.openstreetmap.org/copyright"
							rel="noreferrer noopener"
							target="_blank"
						>
							© OpenStreetMap contributors
						</a>
					) : (
						reviewStatus
					)}
				</span>
				<Button
					aria-label={
						saved
							? `Убрать из подборки: ${supplier.name}`
							: `В подборку: ${supplier.name}`
					}
					aria-pressed={saved}
					onClick={onSave}
					size="icon"
					variant="ghost"
				>
					<Bookmark aria-hidden="true" fill={saved ? "currentColor" : "none"} />
				</Button>
			</div>
			<div className={styles.cardTitle}>
				<span className={styles.supplierIcon}>
					<Store aria-hidden="true" size={22} />
				</span>
				<div>
					<h3>{supplier.name}</h3>
					<p>
						{supplier.facts.assortment?.value ??
							(fromMap ? "Возможный поставщик" : unknown)}
					</p>
				</div>
			</div>
			<dl className={styles.summaryFacts}>
				{summaryFields.map((field) => (
					<div key={field}>
						<dt>{fields[field]}</dt>
						<dd>
							<Fact field={field} supplier={supplier} />
						</dd>
					</div>
				))}
			</dl>

			<details className={styles.details}>
				<summary>
					Контакты и детали <ChevronDown aria-hidden="true" size={16} />
				</summary>
				<dl className={styles.summaryFacts}>
					{(
						[
							"contact",
							"city",
							...(fromMap ? (["address", "website"] as const) : []),
							"packaging",
							"documents",
						] satisfies SupplierField[]
					).map((field) => (
						<div key={field}>
							<dt>{fields[field]}</dt>
							<dd>
								<Fact field={field} supplier={supplier} />
							</dd>
						</div>
					))}
				</dl>
				<label className={styles.note} htmlFor={noteId}>
					Заметка
					<Textarea
						id={noteId}
						maxLength={500}
						onChange={onNoteChange}
						placeholder="Что уточнить при звонке?"
						value={note}
					/>
				</label>
				<p className={styles.reviewed}>
					{verified ? "Проверено" : "Найдено"}{" "}
					<time dateTime={supplier.checkedAt}>
						{checked(supplier.checkedAt)}
					</time>
				</p>
			</details>

			<footer className={styles.cardFooter}>
				<a href={supplier.url} rel="noreferrer noopener" target="_blank">
					{fromMap ? "На карте" : "На сайт"}{" "}
					<ExternalLink aria-hidden="true" size={14} />
				</a>
				<Button
					aria-label={`Сравнить: ${supplier.name}`}
					aria-pressed={compared}
					disabled={!compared && compareFull}
					onClick={onSelect}
					variant="outline"
				>
					{compared ? (
						<Check aria-hidden="true" data-icon="inline-start" />
					) : (
						<Plus aria-hidden="true" data-icon="inline-start" />
					)}
					{compared ? "Выбран" : "Сравнить"}
				</Button>
			</footer>
		</article>
	);
}

function ComparisonSupplier({
	supplier,
	onRemove,
}: {
	supplier: Supplier;
	onRemove: (supplier: Supplier) => void;
}) {
	const remove = useCallback(() => onRemove(supplier), [onRemove, supplier]);
	return (
		<th scope="col">
			<div className={styles.tableSupplier}>
				<a href={supplier.url} rel="noreferrer noopener" target="_blank">
					{supplier.name}
				</a>
				<Button
					aria-label={`Убрать из сравнения: ${supplier.name}`}
					onClick={remove}
					size="icon-sm"
					variant="ghost"
				>
					<X aria-hidden="true" />
				</Button>
			</div>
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
	return (
		<section
			aria-labelledby="comparison-heading"
			className={styles.comparison}
			id="comparison"
		>
			<div className={styles.sectionHeading}>
				<h2 id="comparison-heading">Сравнение поставщиков</h2>
				<p>Условия, контакты и ссылки на подтверждающие страницы.</p>
			</div>
			<section aria-label="Таблица сравнения" className={styles.tableWrap}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th scope="col">Условия</th>
							{suppliers.map((supplier) => (
								<ComparisonSupplier
									key={supplier.id}
									onRemove={onRemove}
									supplier={supplier}
								/>
							))}
						</tr>
					</thead>
					<tbody>
						{fieldNames
							.filter(
								(field) =>
									(field !== "address" && field !== "website") ||
									suppliers.some((supplier) => supplier.facts[field])
							)
							.map((field) => (
								<tr key={field}>
									<th scope="row">{fields[field]}</th>
									{suppliers.map((supplier) => (
										<td key={supplier.id}>
											<Fact field={field} supplier={supplier} />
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
