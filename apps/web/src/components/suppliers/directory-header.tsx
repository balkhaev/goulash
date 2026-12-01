"use client";

import { Button } from "@goulash/ui/components/button";
import {
	Bookmark,
	ChartNoAxesCombined,
	LayoutDashboard,
	LayoutGrid,
	Wheat,
} from "lucide-react";
import styles from "./directory.module.css";

export type DirectoryView = "overview" | "catalog" | "saved" | "forecast";

export function DirectoryHeader({
	view,
	savedCount,
	onOverview,
	onCatalog,
	onSaved,
	onForecast,
}: {
	view: DirectoryView;
	savedCount: number;
	onOverview: () => void;
	onCatalog: () => void;
	onSaved: () => void;
	onForecast: () => void;
}) {
	return (
		<header className={styles.header}>
			<div className={styles.headerContent}>
				<Button
					aria-label="Goulash, открыть обзор"
					className={styles.brand}
					onClick={onOverview}
					variant="ghost"
				>
					<span className={styles.brandIcon}>
						<Wheat aria-hidden="true" size={21} />
					</span>
					<span className={styles.brandName}>Goulash</span>
				</Button>
				<nav aria-label="Разделы сайта" className={styles.navigation}>
					<Button
						aria-current={view === "overview" ? "page" : undefined}
						className={styles.navButton}
						onClick={onOverview}
						variant="ghost"
					>
						<LayoutDashboard aria-hidden="true" data-icon="inline-start" />{" "}
						Обзор
					</Button>
					<Button
						aria-current={view === "catalog" ? "page" : undefined}
						className={styles.navButton}
						onClick={onCatalog}
						variant="ghost"
					>
						<LayoutGrid aria-hidden="true" data-icon="inline-start" /> Каталог
					</Button>
					<Button
						aria-current={view === "saved" ? "page" : undefined}
						className={styles.navButton}
						onClick={onSaved}
						variant="ghost"
					>
						<Bookmark aria-hidden="true" data-icon="inline-start" /> Подборка
						{savedCount > 0 && (
							<span className={styles.navCount}>{savedCount}</span>
						)}
					</Button>
					<Button
						aria-current={view === "forecast" ? "page" : undefined}
						className={styles.navButton}
						onClick={onForecast}
						variant="ghost"
					>
						<ChartNoAxesCombined aria-hidden="true" data-icon="inline-start" />{" "}
						Прогноз
					</Button>
				</nav>
			</div>
		</header>
	);
}
