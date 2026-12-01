"use client";

import { categories, regions } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import {
	BookmarkPlus,
	Download,
	FolderOpen,
	List,
	Table2,
	Trash2,
} from "lucide-react";
import {
	type ChangeEvent,
	type FormEvent,
	type MouseEvent,
	useCallback,
	useState,
} from "react";
import { toast } from "sonner";

import styles from "./forecast.module.css";
import { downloadForecast } from "./forecast-excel";
import { forecastPurchase, parseForecastDraft } from "./forecast-model";
import { estimateForecastDelivery } from "./market/delivery-model";
import {
	type ForecastPlan,
	forecastNameLimit,
	formatForecastDate,
	removeForecast,
	type SavedForecast,
	writeForecast,
} from "./saved-forecast";

export function ForecastExportButton({
	plan,
	name,
}: {
	plan: ForecastPlan;
	name: string;
}) {
	const [downloading, setDownloading] = useState(false);

	const download = useCallback(async () => {
		setDownloading(true);
		try {
			await downloadForecast(plan, name);
		} catch {
			toast.error("Не удалось выгрузить план. Попробуйте ещё раз.");
		} finally {
			setDownloading(false);
		}
	}, [name, plan]);

	return (
		<Button
			className={styles.action}
			disabled={downloading}
			onClick={download}
			type="button"
			variant="outline"
		>
			<Download aria-hidden="true" data-icon="inline-start" />
			{downloading ? "Выгружаем…" : "Скачать Excel"}
		</Button>
	);
}

export function ForecastActions({
	defaultName,
	onSave,
	plan,
	saved,
}: {
	defaultName: string;
	onSave: (name: string, plan: ForecastPlan) => boolean;
	plan: ForecastPlan;
	saved: boolean;
}) {
	const [naming, setNaming] = useState(false);
	const [name, setName] = useState(defaultName);

	const submit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			const title = name.trim();
			if (title && onSave(title, plan)) {
				setNaming(false);
			}
		},
		[name, onSave, plan]
	);
	const toggleNaming = useCallback(() => {
		setName(defaultName);
		setNaming((current) => !current);
	}, [defaultName]);
	const changeName = useCallback((event: ChangeEvent<HTMLInputElement>) => {
		setName(event.currentTarget.value);
	}, []);

	return (
		<div className={styles.resultActions}>
			<div className={styles.historyActions}>
				<Button
					aria-expanded={naming}
					className={styles.action}
					onClick={toggleNaming}
					type="button"
				>
					<BookmarkPlus aria-hidden="true" data-icon="inline-start" />
					{saved ? "Обновить прогноз" : "Сохранить прогноз"}
				</Button>
				<ForecastExportButton name={defaultName} plan={plan} />
			</div>
			{naming ? (
				<form className={styles.naming} onSubmit={submit}>
					<label className={styles.field}>
						<span>Название прогноза</span>
						<input
							maxLength={forecastNameLimit}
							onChange={changeName}
							required
							value={name}
						/>
					</label>
					<Button
						className={styles.action}
						disabled={!name.trim()}
						type="submit"
						variant="outline"
					>
						{saved ? "Обновить" : "Сохранить"}
					</Button>
				</form>
			) : null}
		</div>
	);
}

type HistoryView = "list" | "table";

const kilograms = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 });
const rubles = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export function ForecastHistory({
	items,
	onOpen,
}: {
	items: SavedForecast[];
	onOpen: (forecast: SavedForecast) => void;
}) {
	const [view, setView] = useState<HistoryView>("list");
	const showList = useCallback(() => setView("list"), []);
	const showTable = useCallback(() => setView("table"), []);

	return (
		<details className={styles.history}>
			<summary>
				Сохранённые прогнозы{items.length ? ` (${items.length})` : ""}
			</summary>
			{items.length ? (
				<>
					<div className={styles.historyToolbar}>
						<p className={styles.historyHint}>
							Показаны данные базового сценария.
						</p>
						<fieldset
							aria-label="Вид истории прогнозов"
							className={styles.historySwitch}
						>
							<Button
								aria-pressed={view === "list"}
								onClick={showList}
								size="sm"
								type="button"
								variant={view === "list" ? "secondary" : "ghost"}
							>
								<List aria-hidden="true" data-icon="inline-start" /> Список
							</Button>
							<Button
								aria-pressed={view === "table"}
								onClick={showTable}
								size="sm"
								type="button"
								variant={view === "table" ? "secondary" : "ghost"}
							>
								<Table2 aria-hidden="true" data-icon="inline-start" /> Таблица
							</Button>
						</fieldset>
					</div>
					<ForecastHistoryContent items={items} onOpen={onOpen} view={view} />
				</>
			) : (
				<p className={styles.hint}>
					Сохраните первый прогноз из плана закупки. История хранится в этом
					браузере.
				</p>
			)}
		</details>
	);
}

function ForecastHistoryContent({
	items,
	onOpen,
	view,
}: {
	items: SavedForecast[];
	onOpen: (forecast: SavedForecast) => void;
	view: HistoryView;
}) {
	const entries = items.map((item) => (
		<ForecastHistoryItem
			item={item}
			key={item.id}
			onOpen={onOpen}
			view={view}
		/>
	));
	if (view === "list") {
		return <ul className={styles.historyList}>{entries}</ul>;
	}
	return (
		<section
			aria-label="Прокрутка таблицы прогнозов"
			className={styles.historyTableFrame}
			// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard focus allows horizontal scrolling on narrow screens.
			tabIndex={0}
		>
			<table
				aria-label="Сохранённые прогнозы, базовый сценарий"
				className={styles.historyTable}
			>
				<thead>
					<tr>
						<th scope="col">Прогноз</th>
						<th className={styles.historyNumber} scope="col">
							К заказу
						</th>
						<th className={styles.historyNumber} scope="col">
							Бюджет
						</th>
						<th className={styles.historyNumber} scope="col">
							Дефицит до поставки
						</th>
						<th scope="col">Действия</th>
					</tr>
				</thead>
				<tbody>{entries}</tbody>
			</table>
		</section>
	);
}

function remove(item: SavedForecast) {
	if (!removeForecast(item.id)) {
		toast.error("Не удалось удалить прогноз из браузера.");
		return;
	}
	toast.success("Прогноз удалён", {
		action: {
			label: "Вернуть",
			onClick: () => {
				if (!writeForecast(item)) {
					toast.error("Не удалось восстановить прогноз.");
				}
			},
		},
	});
}

function ForecastHistoryItem({
	item,
	onOpen,
	view,
}: {
	item: SavedForecast;
	onOpen: (forecast: SavedForecast) => void;
	view: HistoryView;
}) {
	const {
		draft,
		filters: { category, region },
		pricing,
	} = item.plan;
	const input = parseForecastDraft(draft);
	const base = input ? forecastPurchase(input, pricing?.quote).base : undefined;
	const quantity = base ? `${kilograms.format(base.orderKg)} кг` : "—";
	const shortage = base
		? `${kilograms.format(base.preDeliveryShortage)} кг`
		: "—";
	const total = base ? estimateForecastDelivery(base, pricing)?.total : null;
	const cost = total ?? base?.cost;
	const budget = typeof cost === "number" ? `${rubles.format(cost)} ₽` : "—";
	const budgetDescription = typeof total === "number" ? "С доставкой" : "Товар";
	const openItem = useCallback(
		(event: MouseEvent<HTMLButtonElement>) => {
			const details = event.currentTarget.closest("details");
			if (details) {
				details.open = false;
			}
			onOpen(item);
		},
		[item, onOpen]
	);
	const removeItem = useCallback(() => remove(item), [item]);

	const description = (
		<div className={styles.historyText}>
			<strong>{item.name}</strong>
			<span className={styles.historyMeta}>
				{categories[category].label} · {regions[region]} ·{" "}
				<time dateTime={item.savedAt}>{formatForecastDate(item.savedAt)}</time>
				{item.plan.sample ? " · Пример" : ""}
			</span>
		</div>
	);
	const actions = (
		<div className={styles.historyActions}>
			<Button
				className={styles.action}
				onClick={openItem}
				type="button"
				variant="outline"
			>
				<FolderOpen aria-hidden="true" data-icon="inline-start" /> Открыть
			</Button>
			<ForecastExportButton name={item.name} plan={item.plan} />
			<Button
				aria-label={`Удалить прогноз «${item.name}»`}
				className={styles.action}
				onClick={removeItem}
				size="icon"
				title="Удалить прогноз"
				type="button"
				variant="ghost"
			>
				<Trash2 aria-hidden="true" size={16} />
			</Button>
		</div>
	);

	if (view === "table") {
		return (
			<tr>
				<th scope="row">{description}</th>
				<td className={styles.historyNumber}>{quantity}</td>
				<td className={styles.historyNumber}>
					{budget}
					{typeof cost === "number" ? (
						<div className={styles.historyMeta}>{budgetDescription}</div>
					) : null}
				</td>
				<td className={styles.historyNumber}>{shortage}</td>
				<td>{actions}</td>
			</tr>
		);
	}

	return (
		<li className={styles.historyItem}>
			<div className={styles.historySummary}>
				{description}
				<dl className={styles.historyMetrics}>
					<div>
						<dt>К заказу</dt>
						<dd>{quantity}</dd>
					</div>
					<div>
						<dt>{typeof cost === "number" ? budgetDescription : "Бюджет"}</dt>
						<dd>{budget}</dd>
					</div>
					<div>
						<dt>Дефицит</dt>
						<dd>{shortage}</dd>
					</div>
				</dl>
			</div>
			{actions}
		</li>
	);
}
