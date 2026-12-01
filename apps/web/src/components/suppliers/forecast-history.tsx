"use client";

import { categories, regions } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import { BookmarkPlus, Download, FolderOpen, Trash2 } from "lucide-react";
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

export function ForecastHistory({
	items,
	onOpen,
}: {
	items: SavedForecast[];
	onOpen: (forecast: SavedForecast) => void;
}) {
	return (
		<details className={styles.history}>
			<summary>
				Сохранённые прогнозы{items.length ? ` (${items.length})` : ""}
			</summary>
			<p className={styles.hint}>Прогнозы хранятся в этом браузере.</p>
			{items.length ? (
				<ul className={styles.historyList}>
					{items.map((item) => (
						<ForecastHistoryItem item={item} key={item.id} onOpen={onOpen} />
					))}
				</ul>
			) : (
				<p className={styles.hint}>
					Сохраните первый прогноз из плана закупки.
				</p>
			)}
		</details>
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
}: {
	item: SavedForecast;
	onOpen: (forecast: SavedForecast) => void;
}) {
	const { category, region } = item.plan.filters;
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

	return (
		<li className={styles.historyItem}>
			<div className={styles.historyText}>
				<strong>{item.name}</strong>
				<span className={styles.historyMeta}>
					{categories[category].label} · {regions[region]} ·{" "}
					{formatForecastDate(item.savedAt)}
					{item.plan.sample ? " · Пример" : ""}
				</span>
			</div>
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
		</li>
	);
}
