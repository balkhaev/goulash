import {
	fields,
	type Supplier,
	type SupplierField,
} from "@goulash/api/suppliers/model";
import { CircleHelp, ExternalLink, MapPin, ShieldCheck } from "lucide-react";

import styles from "./supplier-card.module.css";

export function SupplierFact({
	supplier,
	field,
}: {
	supplier: Supplier;
	field: SupplierField;
}) {
	const fact = supplier.facts[field];

	if (!fact) {
		const missing =
			field === "availability" ? "Остаток уточнить" : "Уточнить у поставщика";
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

export function FactRows({
	supplier,
	names,
}: {
	supplier: Supplier;
	names: SupplierField[];
}) {
	if (names.length === 0) {
		return null;
	}

	return (
		<dl className={styles.facts}>
			{names.map((field) => (
				<div className={styles.factRow} data-field={field} key={field}>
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

export function OfferOverview({ supplier }: { supplier: Supplier }) {
	return (
		<dl className={styles.offer}>
			<div className={styles.price}>
				<dt>Цена по данным сайта</dt>
				<dd>
					<SupplierFact field="price" supplier={supplier} />
				</dd>
			</div>
			<div className={styles.availability}>
				<dt>Наличие</dt>
				<dd>
					<SupplierFact field="availability" supplier={supplier} />
				</dd>
			</div>
		</dl>
	);
}
