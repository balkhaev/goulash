import { Button } from "@goulash/ui/components/button";
import { LayoutGrid, List, Table2 } from "lucide-react";
import { type MouseEvent, useCallback } from "react";

import type { SupplierView } from "./supplier-compact";
import styles from "./supplier-results.module.css";

const options = [
	{ icon: LayoutGrid, label: "Карточки", value: "cards" },
	{ icon: List, label: "Список", value: "list" },
	{ icon: Table2, label: "Таблица", value: "table" },
] as const;

export function CatalogViewPicker({
	onChange,
	view,
}: {
	onChange: (view: SupplierView) => void;
	view: SupplierView;
}) {
	const change = useCallback(
		(event: MouseEvent<HTMLButtonElement>) => {
			const option = options.find(
				({ value }) => value === event.currentTarget.value
			);
			if (option) {
				onChange(option.value);
			}
		},
		[onChange]
	);

	return (
		<fieldset aria-label="Вид каталога" className={styles.viewPicker}>
			{options.map(({ icon: Icon, label, value }) => (
				<Button
					aria-pressed={value === view}
					key={value}
					onClick={change}
					size="sm"
					type="button"
					value={value}
					variant={value === view ? "secondary" : "ghost"}
				>
					<Icon aria-hidden="true" data-icon="inline-start" /> {label}
				</Button>
			))}
		</fieldset>
	);
}
