"use client";

import {
	categories,
	type LiveSearchResult,
	regions,
	type Supplier,
	type SupplierFilters,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { Skeleton } from "@goulash/ui/components/skeleton";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
	ArrowDown,
	Compass,
	ExternalLink,
	Info,
	LoaderCircle,
} from "lucide-react";
import { useCallback, useState } from "react";

import { useTRPC } from "@/utils/trpc";

import styles from "./catalog.module.css";
import { CatalogViewPicker } from "./catalog-view-picker";
import directory from "./directory.module.css";
import type { SupplierView } from "./supplier-compact";
import { type ComparisonSelection, SupplierGrid } from "./supplier-grid";
import type { useSupplierWorkspace } from "./supplier-workspace";

const liveMessages: Record<LiveSearchResult["status"], string> = {
	complete: "Дополнительных поставщиков по этим фильтрам не найдено.",
	error:
		"Поисковый сервис не ответил. Попробуйте ещё раз через несколько минут.",
	limited: "Лимит живого поиска исчерпан. Попробуйте позже.",
	links: "Поиск нашёл страницы. На них можно уточнить условия напрямую.",
};

type Workspace = ReturnType<typeof useSupplierWorkspace>;

function sameFilters(
	first: SupplierFilters | undefined,
	second: SupplierFilters
) {
	return first?.category === second.category && first.region === second.region;
}

const supplierPlural = new Intl.PluralRules("ru");
const whitespace = /\s+/u;

function searchText(value: string) {
	return value.normalize("NFKC").toLowerCase().replaceAll("ё", "е");
}

function matchSuppliers(suppliers: Supplier[] | undefined, query: string) {
	const tokens = searchText(query).trim().split(whitespace).filter(Boolean);
	if (!(suppliers && tokens.length > 0)) {
		return suppliers;
	}

	return suppliers.filter(({ name, facts }) => {
		const text = searchText(
			[
				name,
				facts.assortment?.value,
				facts.packaging?.value,
				facts.price?.value,
			].join(" ")
		);
		return tokens.every((token) => text.includes(token));
	});
}

function pluralSuppliers(total: number) {
	const format = supplierPlural.select(total);
	const words = {
		few: "поставщика",
		many: "поставщиков",
		one: "поставщик",
		other: "поставщика",
		two: "поставщика",
		zero: "поставщиков",
	};
	return `${total} ${words[format]}`;
}

function CatalogLoading() {
	return (
		<div className={directory.grid} role="status">
			<span className="sr-only">Загружаем каталог</span>
			{[0, 1, 2].map((item) => (
				<div aria-hidden="true" className={styles.loadingCard} key={item}>
					<Skeleton className={styles.loadingPill} />
					<Skeleton className={styles.loadingTitle} />
					<Skeleton className={styles.loadingLine} />
					<Skeleton className={styles.loadingLine} />
					<Skeleton className={styles.loadingLine} />
				</div>
			))}
		</div>
	);
}

function LiveResults({
	result,
	comparison,
	view,
	workspace,
}: {
	result: LiveSearchResult;
	comparison: ComparisonSelection;
	view: SupplierView;
	workspace: Workspace;
}) {
	const fromMap = result.source === "osm";
	const message =
		fromMap && result.status === "complete"
			? "В OpenStreetMap не нашлось организаций с признаками нужного ассортимента."
			: liveMessages[result.status];
	const mapNotice =
		result.mapScope === "snapshot"
			? "Поиск по региону недоступен. Адрес сохранён из OpenStreetMap, товар есть в каталоге сети. Наличие в магазине уточните у продавца."
			: "В данных OpenStreetMap есть признаки нужного ассортимента. Наличие товара и доставку уточните у продавца.";

	if (result.suppliers.length > 0) {
		return (
			<section
				aria-labelledby="live-heading"
				className={styles.liveResults}
				id="live-results"
			>
				<div className={styles.liveHeading}>
					<span className={styles.liveIcon}>
						<Compass aria-hidden="true" size={21} />
					</span>
					<div className={styles.sectionTitleBlock}>
						<h2 className={directory.displayTitle} id="live-heading">
							{fromMap ? "Найдено на карте" : "Из интернета"}
						</h2>
						<p>
							{fromMap
								? mapNotice
								: "Сведения извлечены из фрагментов страниц. Проверьте условия на сайте поставщика."}
						</p>
					</div>
				</div>
				<SupplierGrid
					comparison={comparison}
					label={
						fromMap
							? "Найденные на карте поставщики"
							: "Найденные в интернете поставщики"
					}
					suppliers={result.suppliers}
					view={view}
					workspace={workspace}
				/>
			</section>
		);
	}

	return (
		<div className={styles.liveResults}>
			<p className={styles.notice} role="status">
				<Info aria-hidden="true" size={18} />
				{message}
			</p>
			{result.links.length > 0 && (
				<ul className={styles.searchLinks}>
					{result.links.map((link) => (
						<li key={link.url}>
							<a
								className={styles.searchLink}
								href={link.url}
								rel="noreferrer noopener"
								target="_blank"
							>
								{link.title} <ExternalLink aria-hidden="true" size={15} />
							</a>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

export function CatalogResults({
	filters,
	initialFilters,
	initialSuppliers,
	comparison,
	query,
	workspace,
}: {
	filters: SupplierFilters;
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
	comparison: ComparisonSelection;
	query: string;
	workspace: Workspace;
}) {
	const [view, setView] = useState<SupplierView>("cards");
	const trpc = useTRPC();
	const catalog = useQuery(
		trpc.suppliers.list.queryOptions(filters, {
			initialData: sameFilters(initialFilters, filters)
				? initialSuppliers
				: undefined,
			staleTime: 300_000,
		})
	);
	const live = useMutation(trpc.suppliers.findMore.mutationOptions());
	const currentLive = sameFilters(live.variables, filters);
	const searching = currentLive && live.isPending;
	const { mutate } = live;
	const { refetch } = catalog;
	const findMore = useCallback(() => mutate(filters), [filters, mutate]);
	const retryCatalog = useCallback(async () => {
		await refetch();
	}, [refetch]);
	const suppliers = matchSuppliers(catalog.data, query);
	const result = currentLive ? live.data : undefined;
	const found = result?.suppliers.length ?? 0;

	return (
		<section aria-labelledby="results-title" className={styles.results}>
			<div className={styles.resultsHeader}>
				<div className={styles.sectionTitleBlock}>
					<h2 className={directory.displayTitle} id="results-title">
						{categories[filters.category].label}
					</h2>
					<p aria-live="polite">
						{regions[filters.region]}
						{suppliers ? ` · ${pluralSuppliers(suppliers.length)}` : ""}
					</p>
				</div>
				<div className={styles.resultsActions}>
					<CatalogViewPicker onChange={setView} view={view} />
					<Button
						className={styles.searchButton}
						disabled={searching}
						onClick={findMore}
						variant="outline"
					>
						{searching ? (
							<LoaderCircle
								aria-hidden="true"
								className={styles.spinner}
								data-icon="inline-start"
							/>
						) : (
							<Compass aria-hidden="true" data-icon="inline-start" />
						)}
						{searching ? "Ищем…" : "Найти ещё"}
					</Button>
				</div>
			</div>
			{found > 0 && (
				<div className={styles.resultNotice}>
					<span role="status">
						Найдено дополнительно: {pluralSuppliers(found)}
					</span>
					<a className={styles.resultJump} href="#live-results">
						К результатам <ArrowDown aria-hidden="true" size={16} />
					</a>
				</div>
			)}
			{catalog.isFetching && !suppliers ? <CatalogLoading /> : null}
			{catalog.isError ? (
				<div className={styles.notice} role="alert">
					<Info aria-hidden="true" size={18} /> Каталог не загрузился.
					<Button
						className={directory.action}
						onClick={retryCatalog}
						variant="outline"
					>
						Повторить
					</Button>
				</div>
			) : null}
			{suppliers?.length === 0 ? (
				<p className={styles.notice}>
					{query.trim()
						? "По запросу ничего не нашлось. Попробуйте другое название."
						: "В каталоге пока нет поставщиков по этим фильтрам."}
				</p>
			) : null}
			{suppliers && suppliers.length > 0 ? (
				<SupplierGrid
					comparison={comparison}
					label={`Каталог поставщиков · ${categories[filters.category].label}`}
					suppliers={suppliers}
					view={view}
					workspace={workspace}
				/>
			) : null}
			{searching ? (
				<p className={styles.notice} role="status">
					Ищем дополнительные варианты по выбранной категории и региону.
				</p>
			) : null}
			{currentLive && live.isError ? (
				<p className={styles.notice} role="status">
					Не удалось запустить поиск. Попробуйте ещё раз.
				</p>
			) : null}
			{result ? (
				<LiveResults
					comparison={comparison}
					result={result}
					view={view}
					workspace={workspace}
				/>
			) : null}
		</section>
	);
}
