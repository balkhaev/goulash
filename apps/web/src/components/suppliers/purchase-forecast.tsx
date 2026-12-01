"use client";

import {
	categories,
	regions,
	type Supplier,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { CalendarRange, ChartNoAxesCombined, FlaskConical } from "lucide-react";
import { type ChangeEvent, type FormEvent, useCallback, useState } from "react";

import { toast } from "sonner";

import { useTRPC } from "@/utils/trpc";

import directory from "./directory.module.css";
import styles from "./forecast.module.css";
import { ForecastActions, ForecastHistory } from "./forecast-history";
import {
	type ForecastDraft,
	type ForecastField,
	forecastPurchase,
	formatWeight,
	initialForecastDraft,
	parseCustomQuote,
	parseForecastDraft,
} from "./forecast-model";
import { ForecastResults } from "./forecast-results";
import {
	type ForecastPlan,
	formatForecastDate,
	type SavedForecast,
	useSavedForecasts,
	writeForecast,
} from "./saved-forecast";

const weekIndexes = [0, 1, 2, 3] as const;
const settings: { name: ForecastField; label: string; unit: string }[] = [
	{ label: "Остаток сейчас", name: "stock", unit: "кг" },
	{ label: "Ожидание поставки", name: "leadDays", unit: "дн." },
	{ label: "Запас после поставки", name: "coverageDays", unit: "дн." },
	{ label: "Резерв", name: "reserveDays", unit: "дн." },
];
const examples: Record<
	SupplierFilters["category"],
	Pick<ForecastDraft, "stock" | "weeks">
> = {
	fillings: { stock: "10", weeks: ["12", "17", "14", "19"] },
	flour: { stock: "65", weeks: ["78", "92", "84", "96"] },
	yeast: { stock: "1,4", weeks: ["1,1", "1,3", "1,5", "1,7"] },
};

function ForecastInputField({
	id,
	label,
	unit,
	value,
	onChange,
}: {
	id: string;
	label: string;
	unit: string;
	value: string;
	onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
	return (
		<label className={styles.field} htmlFor={id}>
			<span>{label}</span>
			<span className={styles.inputWrap}>
				<input
					autoComplete="off"
					id={id}
					inputMode="decimal"
					maxLength={14}
					name={id}
					onChange={onChange}
					type="text"
					value={value}
				/>
				<span aria-hidden="true" className={styles.unit}>
					{unit}
				</span>
			</span>
		</label>
	);
}

interface ForecastProps {
	filters: SupplierFilters;
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
	onFilters: (next: SupplierFilters) => void;
	visible: boolean;
}

function forecastForFilters(
	forecast: SavedForecast | undefined,
	filters: SupplierFilters
) {
	const stored = forecast?.plan.filters;
	return stored?.category === filters.category &&
		stored.region === filters.region
		? forecast
		: undefined;
}

export function PurchaseForecast(props: ForecastProps) {
	const forecasts = useSavedForecasts();
	const [selection, setSelection] = useState<{
		forecast?: SavedForecast;
		revision: number;
	}>({ revision: 0 });
	const { filters, onFilters, visible } = props;

	const open = useCallback(
		(forecast: SavedForecast) => {
			onFilters(forecast.plan.filters);
			setSelection(({ revision }) => ({ forecast, revision: revision + 1 }));
			window.scrollTo(0, 0);
		},
		[onFilters]
	);

	const changeFilters = useCallback(
		(next: SupplierFilters) => {
			if (next.category !== filters.category) {
				setSelection(({ revision }) => ({ revision }));
			}
			onFilters(next);
		},
		[filters.category, onFilters]
	);

	const initial = forecastForFilters(selection.forecast, filters);

	return (
		<section
			aria-labelledby="forecast-title"
			className={styles.forecast}
			hidden={!visible}
		>
			<div className={styles.heading}>
				<CalendarRange aria-hidden="true" size={24} />
				<div>
					<h1 className={directory.displayTitle} id="forecast-title">
						Прогноз закупки
					</h1>
					<p>
						Рассчитайте, сколько заказать и когда, по расходу вашей пекарни.
					</p>
				</div>
			</div>
			{visible ? <ForecastHistory items={forecasts} onOpen={open} /> : null}
			<ForecastEditor
				{...props}
				initial={initial}
				key={`${filters.category}:${selection.revision}`}
				onFilters={changeFilters}
			/>
		</section>
	);
}

type Pricing = ForecastPlan["pricing"];
interface CustomPrice {
	kilograms: string;
	rubles: string;
}

function initialPriceOption(pricing: Pricing) {
	if (!pricing) {
		return "";
	}
	return pricing.source ? "snapshot" : "manual";
}

function resolvePrice(
	selected: string,
	custom: CustomPrice,
	savedPricing: Pricing,
	options: Supplier[]
): { value: string; pricing?: Pricing } {
	if (selected === "snapshot") {
		return { pricing: savedPricing, value: savedPricing ? selected : "" };
	}
	if (selected === "manual") {
		const quote = parseCustomQuote(custom.kilograms, custom.rubles);
		return { pricing: quote ? { quote } : undefined, value: selected };
	}
	const offer = options.find(({ id }) => id === selected);
	const source = offer?.facts.price;
	if (!(offer?.packQuote && source)) {
		return { value: "" };
	}
	return {
		pricing: {
			quote: offer.packQuote,
			source: { checkedAt: offer.checkedAt, name: offer.name, url: source.url },
		},
		value: selected,
	};
}

function ForecastPriceFields({
	changeCustom,
	chooseOffer,
	custom,
	options,
	savedPricing,
	unavailable,
	value,
}: {
	changeCustom: (event: ChangeEvent<HTMLInputElement>) => void;
	chooseOffer: (event: ChangeEvent<HTMLSelectElement>) => void;
	custom: CustomPrice;
	options: Supplier[];
	savedPricing: Pricing;
	unavailable: boolean;
	value: string;
}) {
	const manual = value === "manual";
	return (
		<fieldset className={styles.group}>
			<legend>Фасовка и цена</legend>
			<label className={styles.field}>
				<span>Предложение для оценки бюджета</span>
				<select onChange={chooseOffer} value={value}>
					<option value="">Только объём закупки</option>
					<option value="manual">Своя фасовка и цена</option>
					{savedPricing ? (
						<option value="snapshot">
							Сохранённая цена · {savedPricing.source?.name} ·{" "}
							{formatWeight(savedPricing.quote.kilograms)}
						</option>
					) : null}
					{options.map(({ id, name, packQuote }) =>
						packQuote ? (
							<option key={id} value={id}>
								{name} · {packQuote.label} · {formatWeight(packQuote.kilograms)}
							</option>
						) : null
					)}
				</select>
			</label>
			{manual ? (
				<div className={styles.fieldsGrid}>
					<ForecastInputField
						id="kilograms"
						label="Вес упаковки"
						onChange={changeCustom}
						unit="кг"
						value={custom.kilograms}
					/>
					<ForecastInputField
						id="rubles"
						label="Цена за упаковку"
						onChange={changeCustom}
						unit="₽"
						value={custom.rubles}
					/>
				</div>
			) : null}
			{unavailable ? (
				<p className={styles.hint}>
					Каталог временно недоступен. Можно ввести свою фасовку и цену.
				</p>
			) : null}
		</fieldset>
	);
}

function ForecastEditor({
	filters,
	initial,
	initialFilters,
	initialSuppliers,
	visible,
	onFilters,
}: ForecastProps & { initial?: SavedForecast }) {
	const trpc = useTRPC();
	const catalog = useQuery(
		trpc.suppliers.list.queryOptions(filters, {
			enabled: visible,
			initialData:
				filters.category === initialFilters.category &&
				filters.region === initialFilters.region
					? initialSuppliers
					: undefined,
			staleTime: 300_000,
		})
	);
	const initialPricing = initial?.plan.pricing;
	const [draft, setDraft] = useState(
		() => initial?.plan.draft ?? initialForecastDraft()
	);
	const [showResult, setShowResult] = useState(Boolean(initial));
	const [sample, setSample] = useState(initial?.plan.sample ?? false);
	const [asOf, setAsOf] = useState(initial?.plan.asOf);
	const [record, setRecord] = useState(initial);
	const [selected, setSelected] = useState(() =>
		initialPriceOption(initialPricing)
	);
	const [custom, setCustom] = useState(() => ({
		kilograms: initialPricing?.quote.kilograms.toString() ?? "",
		rubles: initialPricing?.quote.rubles.toString() ?? "",
	}));
	const options = (catalog.data ?? []).filter(({ packQuote }) => packQuote);
	const savedPricing = initialPricing?.source ? initialPricing : undefined;
	const priceSelection = resolvePrice(selected, custom, savedPricing, options);
	const { pricing } = priceSelection;
	const input = showResult ? parseForecastDraft(draft) : null;
	const currentRecord = forecastForFilters(record, filters);
	const calculationDate = currentRecord ? asOf : undefined;
	const plan: ForecastPlan = {
		asOf: calculationDate,
		draft,
		filters,
		pricing,
		sample,
	};
	const defaultName = `${categories[filters.category].label} · ${regions[filters.region]}`;

	const save = useCallback(
		(name: string, snapshot: ForecastPlan) => {
			const now = new Date().toISOString();
			const item: SavedForecast = {
				id: currentRecord?.id ?? crypto.randomUUID(),
				name,
				plan: { ...snapshot, asOf: snapshot.asOf ?? now },
				savedAt: now,
			};
			if (!writeForecast(item)) {
				toast.error(
					"Не удалось сохранить прогноз. Проверьте доступ к хранилищу браузера."
				);
				return false;
			}
			setRecord(item);
			toast.success("Прогноз сохранён");
			return true;
		},
		[currentRecord?.id]
	);

	const changeFilter = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) => {
			const { name, value } = event.currentTarget;
			const next = supplierFilters.safeParse({ ...filters, [name]: value });
			if (next.success) {
				setSelected("");
				setAsOf(undefined);
				setRecord(undefined);
				onFilters(next.data);
			}
		},
		[filters, onFilters]
	);
	const changeWeek = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		const index = Number(name.slice(-1));
		setAsOf(undefined);
		setDraft((current) => {
			const weeks = [...current.weeks] as ForecastDraft["weeks"];
			weeks[index] = value;
			return { ...current, weeks };
		});
	}, []);
	const changeSetting = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		setAsOf(undefined);
		setDraft((current) => ({ ...current, [name]: value }));
	}, []);
	const chooseOffer = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
		setSelected(event.currentTarget.value);
		setAsOf(undefined);
	}, []);
	const changeCustom = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		setAsOf(undefined);
		setCustom((current) => ({ ...current, [name]: value }));
	}, []);
	const loadExample = useCallback(() => {
		setDraft({ ...initialForecastDraft(), ...examples[filters.category] });
		setAsOf(undefined);
		setRecord(undefined);
		setSample(true);
		setShowResult(true);
	}, [filters.category]);
	const clear = useCallback(() => {
		setDraft(initialForecastDraft());
		setAsOf(undefined);
		setRecord(undefined);
		setSelected("");
		setCustom({ kilograms: "", rubles: "" });
		setSample(false);
		setShowResult(false);
	}, []);
	const submit = useCallback((event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setAsOf(undefined);
		setShowResult(true);
	}, []);

	return (
		<div className={styles.layout}>
			<form className={styles.form} noValidate onSubmit={submit}>
				{calculationDate && currentRecord ? (
					<p className={styles.restored}>
						<strong>{currentRecord.name}</strong>
						<span className={styles.historyMeta}>
							Расчёт от {formatForecastDate(calculationDate)}
						</span>
					</p>
				) : null}
				<div className={styles.context}>
					<label className={styles.field}>
						<span>Категория</span>
						<select
							name="category"
							onChange={changeFilter}
							value={filters.category}
						>
							{Object.entries(categories).map(([key, { label }]) => (
								<option key={key} value={key}>
									{label}
								</option>
							))}
						</select>
					</label>
					<label className={styles.field}>
						<span>Регион доставки</span>
						<select
							name="region"
							onChange={changeFilter}
							value={filters.region}
						>
							{Object.entries(regions).map(([key, label]) => (
								<option key={key} value={key}>
									{label}
								</option>
							))}
						</select>
					</label>
				</div>
				<fieldset className={styles.group}>
					<legend>Фактический расход</legend>
					<p className={styles.hint}>
						Введите расход одного ингредиента за четыре завершённые недели.
					</p>
					<div className={styles.fieldsGrid}>
						{weekIndexes.map((index) => (
							<ForecastInputField
								id={`week-${index}`}
								key={index}
								label={`Неделя ${index + 1}`}
								onChange={changeWeek}
								unit="кг"
								value={draft.weeks[index]}
							/>
						))}
					</div>
				</fieldset>
				<fieldset className={styles.group}>
					<legend>Условия закупки</legend>
					<div className={styles.fieldsGrid}>
						{settings.map(({ name, label, unit }) => (
							<ForecastInputField
								id={name}
								key={name}
								label={label}
								onChange={changeSetting}
								unit={unit}
								value={draft[name]}
							/>
						))}
					</div>
				</fieldset>
				<ForecastPriceFields
					changeCustom={changeCustom}
					chooseOffer={chooseOffer}
					custom={custom}
					options={options}
					savedPricing={savedPricing}
					unavailable={catalog.isError}
					value={priceSelection.value}
				/>
				{sample ? (
					<p className={styles.exampleNote}>
						Загружен пример. Для рабочего плана замените значения на свои.
					</p>
				) : null}
				{showResult && !input ? (
					<p className={styles.formError} role="alert">
						Заполните четыре недели и остаток числом от 0 до 1 000 000 кг.
						Ожидание укажите от 0 до 90 дней, запас после поставки от 1 до 90,
						резерв от 0 до 30. Используйте целые дни.
					</p>
				) : null}
				{showResult && priceSelection.value === "manual" && !pricing ? (
					<p className={styles.formError} role="status">
						Для оценки бюджета введите вес упаковки больше нуля и цену.
					</p>
				) : null}
				<div className={styles.actions}>
					<Button className={styles.action} type="submit">
						Рассчитать
					</Button>
					<Button
						className={styles.action}
						onClick={loadExample}
						type="button"
						variant="outline"
					>
						<FlaskConical aria-hidden="true" data-icon="inline-start" /> Пример
					</Button>
					{showResult ? (
						<Button
							className={styles.action}
							onClick={clear}
							type="button"
							variant="ghost"
						>
							Очистить
						</Button>
					) : null}
				</div>
			</form>
			{input ? (
				<ForecastResults
					actions={
						priceSelection.value === "" || pricing ? (
							<ForecastActions
								defaultName={currentRecord?.name ?? defaultName}
								onSave={save}
								plan={plan}
								saved={Boolean(currentRecord)}
							/>
						) : null
					}
					historical={Boolean(calculationDate)}
					input={input}
					plans={forecastPurchase(input, pricing?.quote)}
					priceSource={pricing?.source}
					quote={pricing?.quote}
				/>
			) : (
				<div className={styles.empty}>
					<ChartNoAxesCombined aria-hidden="true" size={29} />
					<h2>Сколько сырья заказать</h2>
					<p>
						Заполните расход и остаток или откройте пример, чтобы увидеть три
						сценария.
					</p>
				</div>
			)}
		</div>
	);
}
