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
	ArrowDownUp,
	Bookmark,
	ChevronRight,
	ExternalLink,
	LayoutGrid,
	LoaderCircle,
	MapPin,
	Search,
	Wheat,
} from "lucide-react";
import { type ChangeEvent, type ReactNode, useCallback, useState } from "react";

import { useTRPC } from "@/utils/trpc";

import styles from "./supplier-directory.module.css";
import { SupplierCard, SupplierComparison } from "./supplier-results";
import { useSupplierWorkspace } from "./supplier-workspace";

const categoryOptions = Object.keys(
	categories
) as SupplierFilters["category"][];
const regionOptions = Object.keys(regions) as SupplierFilters["region"][];
const compareLimit = 3;

const liveMessages: Record<LiveSearchResult["status"], string> = {
	complete: "Новых поставщиков по этим фильтрам не найдено.",
	error:
		"Поисковый сервис не ответил. Попробуйте ещё раз через несколько минут.",
	limited: "Лимит живого поиска исчерпан. Попробуйте позже.",
	links: "Поиск нашёл страницы. На них можно уточнить условия напрямую.",
};

function sameFilters(
	first: SupplierFilters | undefined,
	second: SupplierFilters
) {
	return first?.category === second.category && first.region === second.region;
}

type RenderCards = (suppliers: Supplier[]) => ReactNode;

function LiveResults({
	result,
	renderCards,
}: {
	result: LiveSearchResult;
	renderCards: RenderCards;
}) {
	const fromMap = result.source === "osm";
	const mapNotes = {
		reference:
			"Поиск по всему региону не ответил. Показываем известные объекты с карты.",
		region: "Кандидаты из OpenStreetMap в выбранном регионе.",
		snapshot:
			"OpenStreetMap не ответил. Показываем сохранённые сведения об объектах с карты.",
	};
	if (result.suppliers.length > 0) {
		return (
			<section aria-labelledby="live-heading" className={styles.liveResults}>
				<div className={styles.sectionHeading}>
					<h2 id="live-heading">
						{fromMap ? "Найдено на карте" : "Из интернета"}
					</h2>
					<p>
						{fromMap
							? `${mapNotes[result.mapScope ?? "region"]} Уточните ассортимент и доставку у продавца.`
							: "Сведения извлечены из фрагментов страниц. Проверьте условия на сайте поставщика."}
					</p>
				</div>
				{renderCards(result.suppliers)}
			</section>
		);
	}
	return (
		<>
			<p className={styles.message} role="status">
				{fromMap && result.status === "complete"
					? "На карте пока нет подходящих организаций по этим фильтрам."
					: liveMessages[result.status]}
			</p>
			{result.links.length > 0 && (
				<ul className={styles.searchLinks}>
					{result.links.map((link) => (
						<li key={link.url}>
							<a href={link.url} rel="noreferrer noopener" target="_blank">
								{link.title} <ExternalLink aria-hidden="true" size={14} />
							</a>
						</li>
					))}
				</ul>
			)}
		</>
	);
}

function CatalogResults({
	filters,
	initialData,
	renderCards,
}: {
	filters: SupplierFilters;
	initialData: Supplier[] | undefined;
	renderCards: RenderCards;
}) {
	const trpc = useTRPC();
	const catalog = useQuery(
		trpc.suppliers.list.queryOptions(filters, {
			initialData,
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
	const suppliers = catalog.data;
	const result = currentLive ? live.data : undefined;

	return (
		<section aria-labelledby="results-heading" className={styles.results}>
			<div className={styles.sectionBar}>
				<div className={styles.sectionHeading}>
					<h2 id="results-heading">Поставщики</h2>
					<p>
						{regions[filters.region]} · {categories[filters.category].label}
						{suppliers ? ` · ${suppliers.length} в каталоге` : ""}
					</p>
				</div>
				<Button
					className={styles.liveButton}
					disabled={searching}
					onClick={findMore}
				>
					{searching ? (
						<LoaderCircle
							aria-hidden="true"
							className={styles.spin}
							data-icon="inline-start"
						/>
					) : (
						<Search aria-hidden="true" data-icon="inline-start" />
					)}
					{searching ? "Ищем поставщиков…" : "Найти ещё"}
				</Button>
			</div>
			{catalog.isFetching && !suppliers ? (
				<div className={styles.grid} role="status">
					<span className="sr-only">Загружаем каталог</span>
					<Skeleton className={styles.placeholder} />
					<Skeleton className={styles.placeholder} />
					<Skeleton className={styles.placeholder} />
				</div>
			) : null}
			{catalog.isError ? (
				<p className={styles.message} role="alert">
					Каталог не загрузился.{" "}
					<Button onClick={retryCatalog} variant="outline">
						Повторить
					</Button>
				</p>
			) : null}
			{suppliers?.length === 0 ? (
				<p className={styles.message}>
					В каталоге пока нет поставщиков по этим фильтрам.
				</p>
			) : null}
			{suppliers && suppliers.length > 0 ? renderCards(suppliers) : null}
			{searching ? (
				<p className={styles.message} role="status">
					Собираем сведения из источника.
				</p>
			) : null}
			{currentLive && live.isError ? (
				<p className={styles.message} role="status">
					Не удалось запустить поиск. Попробуйте ещё раз.
				</p>
			) : null}
			{result ? (
				<LiveResults renderCards={renderCards} result={result} />
			) : null}
		</section>
	);
}

function CatalogFilters({
	filters,
	onChange,
}: {
	filters: SupplierFilters;
	onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}) {
	return (
		<section aria-label="Фильтры каталога" className={styles.filters}>
			<fieldset>
				<legend>Ингредиенты</legend>
				<div className={styles.options}>
					{categoryOptions.map((category) => (
						<label className={styles.option} key={category}>
							<input
								checked={filters.category === category}
								name="category"
								onChange={onChange}
								type="radio"
								value={category}
							/>
							<span className={styles.optionLabel}>
								{categories[category].label}
							</span>
						</label>
					))}
				</div>
			</fieldset>
			<label className={styles.region}>
				<span>Регион доставки</span>
				<span className={styles.selectWrap}>
					<MapPin aria-hidden="true" size={16} />
					<select name="region" onChange={onChange} value={filters.region}>
						{regionOptions.map((region) => (
							<option key={region} value={region}>
								{regions[region]}
							</option>
						))}
					</select>
				</span>
			</label>
		</section>
	);
}

export function SupplierDirectory({
	initialFilters,
	initialSuppliers,
}: {
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
}) {
	const [filters, setFilters] = useState(initialFilters);
	const [savedView, setSavedView] = useState(false);
	const [compared, setCompared] = useState<Supplier[]>([]);
	const workspace = useSupplierWorkspace();
	const saved = Object.values(workspace.saved);

	const showCatalog = useCallback(() => setSavedView(false), []);
	const showSaved = useCallback(() => setSavedView(true), []);
	const changeFilter = useCallback(
		(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
			const { name, value } = event.currentTarget;
			if (name === "category") {
				const category = categoryOptions.find((option) => option === value);
				if (category) {
					setFilters((previous) => ({ ...previous, category }));
				}
				return;
			}
			const region = regionOptions.find((option) => option === value);
			if (region) {
				setFilters((previous) => ({ ...previous, region }));
			}
		},
		[]
	);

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

	const renderCards = useCallback(
		(suppliers: Supplier[]) => (
			<div className={styles.grid}>
				{suppliers.map((supplier) => (
					<SupplierCard
						compared={compared.some((item) => item.id === supplier.id)}
						compareFull={compared.length >= compareLimit}
						key={supplier.id}
						note={workspace.notes[supplier.id] ?? ""}
						onCompare={toggleCompare}
						saved={Object.hasOwn(workspace.saved, supplier.id)}
						supplier={supplier}
					/>
				))}
			</div>
		),
		[compared, toggleCompare, workspace]
	);

	return (
		<div className={styles.shell}>
			<header className={styles.header}>
				<div className={styles.headerInner}>
					<div className={styles.brand}>
						<span className={styles.brandMark}>
							<Wheat aria-hidden="true" size={20} />
						</span>
						Goulash
					</div>
					<nav aria-label="Разделы каталога" className={styles.nav}>
						<Button
							aria-current={savedView ? undefined : "page"}
							onClick={showCatalog}
							variant="ghost"
						>
							<LayoutGrid aria-hidden="true" data-icon="inline-start" /> Каталог
						</Button>
						<Button
							aria-current={savedView ? "page" : undefined}
							onClick={showSaved}
							variant="ghost"
						>
							<Bookmark aria-hidden="true" data-icon="inline-start" /> Подборка{" "}
							<span className={styles.savedCount}>{saved.length}</span>
						</Button>
					</nav>
				</div>
			</header>
			<main className={styles.main}>
				{savedView ? (
					<section aria-labelledby="saved-heading">
						<div className={styles.sectionHeading}>
							<h1 id="saved-heading">Моя подборка</h1>
							<p>Поставщики и заметки доступны в этом браузере.</p>
						</div>
						{saved.length ? (
							renderCards(saved)
						) : (
							<div className={styles.message}>
								<p>
									Сохраните поставщика из каталога, чтобы вернуться к нему
									позже.
								</p>
								<Button onClick={showCatalog} type="button" variant="outline">
									Открыть каталог
								</Button>
							</div>
						)}
					</section>
				) : (
					<>
						<section aria-labelledby="main-heading" className={styles.hero}>
							<p className={styles.heroLabel}>
								<Wheat aria-hidden="true" size={16} /> Закупки для пекарен
							</p>
							<h1 id="main-heading">
								Поставщики
								<br />
								для вашей пекарни
							</h1>
							<p>
								Найдите ингредиенты, сравните условия поставки и свяжитесь
								напрямую.
							</p>
						</section>
						<CatalogFilters filters={filters} onChange={changeFilter} />
						<CatalogResults
							filters={filters}
							initialData={
								sameFilters(initialFilters, filters)
									? initialSuppliers
									: undefined
							}
							renderCards={renderCards}
						/>
					</>
				)}
				{compared.length > 0 && (
					<SupplierComparison onRemove={toggleCompare} suppliers={compared} />
				)}
			</main>
			{compared.length > 0 && (
				<div className={styles.compareDock}>
					<span className={styles.selectedCount}>
						<ArrowDownUp aria-hidden="true" size={16} /> Выбрано{" "}
						{compared.length} из {compareLimit}
					</span>
					<a href="#comparison">
						Сравнить <ChevronRight aria-hidden="true" size={16} />
					</a>
				</div>
			)}
		</div>
	);
}
