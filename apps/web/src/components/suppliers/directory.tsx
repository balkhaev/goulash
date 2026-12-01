"use client";

import type { Supplier, SupplierFilters } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@goulash/ui/components/empty";
import { Bookmark, Columns3 } from "lucide-react";
import { type ReactNode, useCallback, useState } from "react";

import { CatalogFilters } from "./catalog-filters";
import { CatalogResults } from "./catalog-results";
import styles from "./directory.module.css";
import { DirectoryHeader } from "./directory-header";
import { SupplierComparison } from "./supplier-comparison";
import { type ComparisonSelection, SupplierGrid } from "./supplier-grid";
import { useSupplierWorkspace } from "./supplier-workspace";

const compareLimit = 3;

export function SupplierDirectory({
	children,
	initialFilters,
	initialSuppliers,
}: {
	children: ReactNode;
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
}) {
	const [filters, setFilters] = useState(initialFilters);
	const [view, setView] = useState<"catalog" | "saved">("catalog");
	const [compared, setCompared] = useState<Supplier[]>([]);
	const workspace = useSupplierWorkspace();
	const saved = Object.values(workspace.saved);
	const savedView = view === "saved";

	const showCatalog = useCallback(() => {
		setView("catalog");
		window.scrollTo(0, 0);
	}, []);
	const showSaved = useCallback(() => {
		setView("saved");
		window.scrollTo(0, 0);
	}, []);

	const toggleCompare = useCallback((supplier: Supplier) => {
		setCompared((previous) => {
			if (previous.some((item) => item.id === supplier.id)) {
				return previous.filter((item) => item.id !== supplier.id);
			}
			return previous.length < compareLimit
				? [...previous, supplier]
				: previous;
		});
	}, []);

	const comparison: ComparisonSelection = {
		items: compared,
		limit: compareLimit,
		toggle: toggleCompare,
	};

	return (
		<div className={styles.directory}>
			<a className={styles.skipLink} href="#directory-content">
				Перейти к содержимому
			</a>
			<DirectoryHeader
				onCatalog={showCatalog}
				onSaved={showSaved}
				savedCount={saved.length}
				savedView={savedView}
			>
				{compared.length > 0 && (
					<a
						aria-label={`Сравнить поставщиков: ${compared.length} из ${compareLimit}`}
						className={styles.compareLink}
						href="#comparison"
					>
						<Columns3 aria-hidden="true" size={17} />
						<span className={styles.compareLabel}>Сравнить</span>
						<span>
							{compared.length}/{compareLimit}
						</span>
					</a>
				)}
			</DirectoryHeader>
			<main className={styles.content} id="directory-content">
				<div hidden={savedView}>
					{children}
					<CatalogFilters filters={filters} onChange={setFilters} />
					<CatalogResults
						comparison={comparison}
						filters={filters}
						initialFilters={initialFilters}
						initialSuppliers={initialSuppliers}
						workspace={workspace}
					/>
				</div>
				{savedView && (
					<section aria-labelledby="saved-title" className={styles.saved}>
						<div className={styles.savedHeading}>
							<h1 className={styles.displayTitle} id="saved-title">
								Моя подборка
							</h1>
							<p>Сохранённые поставщики и заметки в этом браузере.</p>
						</div>
						{saved.length > 0 ? (
							<SupplierGrid
								comparison={comparison}
								suppliers={saved}
								workspace={workspace}
							/>
						) : (
							<Empty className={styles.savedEmpty}>
								<EmptyHeader>
									<EmptyMedia className={styles.emptyIcon} variant="icon">
										<Bookmark aria-hidden="true" />
									</EmptyMedia>
									<EmptyTitle>В подборке пока пусто</EmptyTitle>
									<EmptyDescription>
										Нажмите на закладку в карточке, чтобы сохранить поставщика.
									</EmptyDescription>
								</EmptyHeader>
								<EmptyContent>
									<Button className={styles.action} onClick={showCatalog}>
										Открыть каталог
									</Button>
								</EmptyContent>
							</Empty>
						)}
					</section>
				)}
				{compared.length > 0 && (
					<SupplierComparison onRemove={toggleCompare} suppliers={compared} />
				)}
			</main>
		</div>
	);
}
