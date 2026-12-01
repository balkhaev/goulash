"use client";

import { Button } from "@goulash/ui/components/button";
import { Bookmark, LayoutGrid, Wheat } from "lucide-react";

import styles from "./directory.module.css";

export function DirectoryHeader({
	savedView,
	savedCount,
	onCatalog,
	onSaved,
}: {
	savedView: boolean;
	savedCount: number;
	onCatalog: () => void;
	onSaved: () => void;
}) {
	return (
		<header className={styles.header}>
			<div className={styles.headerContent}>
				<Button className={styles.brand} onClick={onCatalog} variant="ghost">
					<span className={styles.brandIcon}>
						<Wheat aria-hidden="true" size={21} />
					</span>
					<span className={styles.brandName}>Goulash</span>
				</Button>
				<nav aria-label="Разделы каталога" className={styles.navigation}>
					<Button
						aria-current={savedView ? undefined : "page"}
						className={styles.navButton}
						onClick={onCatalog}
						variant="ghost"
					>
						<LayoutGrid aria-hidden="true" data-icon="inline-start" /> Каталог
					</Button>
					<Button
						aria-current={savedView ? "page" : undefined}
						className={styles.navButton}
						onClick={onSaved}
						variant="ghost"
					>
						<Bookmark aria-hidden="true" data-icon="inline-start" /> Подборка
						{savedCount > 0 && (
							<span className={styles.navCount}>{savedCount}</span>
						)}
					</Button>
				</nav>
			</div>
		</header>
	);
}
