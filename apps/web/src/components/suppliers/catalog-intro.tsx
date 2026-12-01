import { Button } from "@goulash/ui/components/button";
import { ArrowDown, ArrowRight } from "lucide-react";
import Image from "next/image";

import styles from "./catalog.module.css";

export function CatalogIntro({ onCatalog }: { onCatalog: () => void }) {
	return (
		<section aria-labelledby="catalog-title" className={styles.hero}>
			<div className={styles.heroCopy}>
				<h1 className={styles.heroTitle} id="catalog-title">
					Поставщики для пекарен
				</h1>
				<p>Мука, дрожжи и начинки с доставкой по Москве и Подмосковью.</p>
				<div className={styles.heroActions}>
					<Button
						className={styles.heroAction}
						onClick={onCatalog}
						variant="secondary"
					>
						Весь каталог{" "}
						<ArrowRight aria-hidden="true" data-icon="inline-end" />
					</Button>
					<a className={styles.heroLink} href="#market-analysis">
						Анализ рынка <ArrowDown aria-hidden="true" size={16} />
					</a>
				</div>
			</div>
			<div className={styles.heroVisual}>
				<Image
					alt=""
					className={styles.heroPhoto}
					fill
					preload
					sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1264px) 48vw, 600px"
					src="/images/bakery-ingredients.webp"
				/>
			</div>
		</section>
	);
}
