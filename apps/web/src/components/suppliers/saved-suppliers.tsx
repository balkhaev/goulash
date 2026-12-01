"use client";

import type { Supplier } from "@goulash/api/suppliers/model";
import { Button } from "@goulash/ui/components/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@goulash/ui/components/empty";
import { Bookmark } from "lucide-react";

import styles from "./directory.module.css";
import { type ComparisonSelection, SupplierGrid } from "./supplier-grid";
import type { useSupplierWorkspace } from "./supplier-workspace";

export function SavedSuppliers({
	suppliers,
	comparison,
	workspace,
	onCatalog,
}: {
	suppliers: Supplier[];
	comparison: ComparisonSelection;
	workspace: ReturnType<typeof useSupplierWorkspace>;
	onCatalog: () => void;
}) {
	return (
		<section aria-labelledby="saved-title" className={styles.saved}>
			<div className={styles.savedHeading}>
				<h1 className={styles.displayTitle} id="saved-title">
					Моя подборка
				</h1>
				<p>Условия на момент сохранения и ваши заметки.</p>
			</div>
			{suppliers.length > 0 ? (
				<SupplierGrid
					comparison={comparison}
					suppliers={suppliers}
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
						<Button className={styles.action} onClick={onCatalog}>
							Открыть каталог
						</Button>
					</EmptyContent>
				</Empty>
			)}
		</section>
	);
}
