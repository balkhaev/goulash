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

import { useTRPC } from "@/utils/trpc";

import directory from "./directory.module.css";
import styles from "./forecast.module.css";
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

export function PurchaseForecast({
	filters,
	initialFilters,
	initialSuppliers,
	visible,
	onFilters,
}: {
	filters: SupplierFilters;
	initialFilters: SupplierFilters;
	initialSuppliers: Supplier[];
	visible: boolean;
	onFilters: (next: SupplierFilters) => void;
}) {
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
	const [draft, setDraft] = useState(initialForecastDraft);
	const [showResult, setShowResult] = useState(false);
	const [sample, setSample] = useState(false);
	const [selected, setSelected] = useState("");
	const [custom, setCustom] = useState({ kilograms: "", rubles: "" });
	const options = (catalog.data ?? []).filter(({ packQuote }) => packQuote);
	const offer = options.find(({ id }) => id === selected);
	const manual = selected === "manual";
	const quote = manual
		? parseCustomQuote(custom.kilograms, custom.rubles)
		: offer?.packQuote;
	const input = showResult ? parseForecastDraft(draft) : null;
	const source = offer?.facts.price;

	const changeFilter = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) => {
			const { name, value } = event.currentTarget;
			const next = supplierFilters.safeParse({ ...filters, [name]: value });
			if (next.success) {
				onFilters(next.data);
			}
		},
		[filters, onFilters]
	);
	const changeWeek = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		const index = Number(name.slice(-1));
		setDraft((current) => {
			const weeks = [...current.weeks] as ForecastDraft["weeks"];
			weeks[index] = value;
			return { ...current, weeks };
		});
	}, []);
	const changeSetting = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		setDraft((current) => ({ ...current, [name]: value }));
	}, []);
	const chooseOffer = useCallback(
		(event: ChangeEvent<HTMLSelectElement>) =>
			setSelected(event.currentTarget.value),
		[]
	);
	const changeCustom = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = event.currentTarget;
		setCustom((current) => ({ ...current, [name]: value }));
	}, []);
	const loadExample = useCallback(() => {
		setDraft({ ...initialForecastDraft(), ...examples[filters.category] });
		setSample(true);
		setShowResult(true);
	}, [filters.category]);
	const clear = useCallback(() => {
		setDraft(initialForecastDraft());
		setSelected("");
		setCustom({ kilograms: "", rubles: "" });
		setSample(false);
		setShowResult(false);
	}, []);
	const submit = useCallback((event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setShowResult(true);
	}, []);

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
			<div className={styles.layout}>
				<form className={styles.form} noValidate onSubmit={submit}>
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
					<fieldset className={styles.group}>
						<legend>Фасовка и цена</legend>
						<label className={styles.field}>
							<span>Предложение для оценки бюджета</span>
							<select
								onChange={chooseOffer}
								value={offer || manual ? selected : ""}
							>
								<option value="">Только объём закупки</option>
								<option value="manual">Своя фасовка и цена</option>
								{options.map(({ id, name, packQuote }) =>
									packQuote ? (
										<option key={id} value={id}>
											{name} · {packQuote.label} ·{" "}
											{formatWeight(packQuote.kilograms)}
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
						{catalog.isError ? (
							<p className={styles.hint}>
								Каталог временно недоступен. Можно ввести свою фасовку и цену.
							</p>
						) : null}
					</fieldset>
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
					{showResult && manual && !quote ? (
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
							<FlaskConical aria-hidden="true" data-icon="inline-start" />{" "}
							Пример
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
						input={input}
						plans={forecastPurchase(input, quote)}
						priceSource={
							offer && source
								? { checkedAt: offer.checkedAt, url: source.url }
								: undefined
						}
						quote={quote}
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
		</section>
	);
}
