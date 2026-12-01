import type { SupplierField } from "@goulash/api/suppliers/model";
import type { ReactNode } from "react";

import {
	SupplierBookmark,
	SupplierCompare,
	SupplierSourceLink,
} from "./supplier-actions";
import type { SupplierEntryProps } from "./supplier-card";
import { SupplierDetails } from "./supplier-details";
import { SupplierFact, SupplierStatus } from "./supplier-facts";
import styles from "./supplier-results.module.css";

type CompactView = "list" | "table";
export type SupplierView = "cards" | CompactView;

const compactFacts = [
	{ field: "price", label: "Цена из источника" },
	{ field: "availability", label: "Наличие" },
	{ field: "delivery", label: "Доставка" },
] as const;

const orderDetails: SupplierField[] = ["packaging", "minimum", "contact"];
const mapDetails: SupplierField[] = ["city", "address", "contact"];

export function SupplierCompactResults({
	children,
	label,
	view,
}: {
	children: ReactNode;
	label: string;
	view: CompactView;
}) {
	if (view === "list") {
		return (
			<ul aria-label={label} className={styles.list}>
				{children}
			</ul>
		);
	}

	return (
		<section
			aria-label={`Прокрутка таблицы «${label}»`}
			className={styles.tableFrame}
			// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard focus enables horizontal table scrolling.
			tabIndex={0}
		>
			<table aria-label={label} className={styles.table}>
				<thead>
					<tr>
						<th scope="col">Поставщик</th>
						{compactFacts.map(({ field, label: title }) => (
							<th data-field={field} key={field} scope="col">
								{title}
							</th>
						))}
						<th scope="col">Действия</th>
					</tr>
				</thead>
				<tbody>{children}</tbody>
			</table>
		</section>
	);
}

export function SupplierCompactEntry({
	compareState,
	note,
	onCompare,
	saved,
	supplier,
	view,
}: SupplierEntryProps & { view: CompactView }) {
	const selected = compareState === "selected";
	const detailFields =
		supplier.source === "osm"
			? mapDetails.filter((field) => supplier.facts[field])
			: orderDetails;
	const identity = (
		<div className={styles.identity}>
			<SupplierStatus supplier={supplier} />
			<h3 className={styles.name}>{supplier.name}</h3>
			{supplier.facts.assortment ? (
				<p className={styles.assortment}>
					<SupplierFact field="assortment" supplier={supplier} />
				</p>
			) : null}
			<SupplierDetails
				extraFields={detailFields}
				note={note}
				supplier={supplier}
			/>
		</div>
	);
	const actions = (
		<div className={styles.entryActions}>
			<div className={styles.actionButtons}>
				<SupplierCompare
					onCompare={onCompare}
					state={compareState}
					supplier={supplier}
				/>
				<SupplierBookmark saved={saved} supplier={supplier} />
			</div>
			<SupplierSourceLink supplier={supplier} />
		</div>
	);

	if (view === "table") {
		return (
			<tr data-selected={selected}>
				<th scope="row">{identity}</th>
				{compactFacts.map(({ field }) => (
					<td data-field={field} key={field}>
						<SupplierFact field={field} supplier={supplier} />
					</td>
				))}
				<td>{actions}</td>
			</tr>
		);
	}

	return (
		<li className={styles.listEntry} data-selected={selected}>
			{identity}
			<dl className={styles.listFacts}>
				{compactFacts.map(({ field, label }) => (
					<div data-field={field} key={field}>
						<dt>{label}</dt>
						<dd>
							<SupplierFact field={field} supplier={supplier} />
						</dd>
					</div>
				))}
			</dl>
			{actions}
		</li>
	);
}
