import { ArrowDown, MapPin } from "lucide-react";
import Image from "next/image";

import styles from "./catalog.module.css";

export function CatalogIntro() {
	return (
		<section aria-labelledby="catalog-title" className={styles.hero}>
			<div className={styles.heroCopy}>
				<div className={styles.heroRegion}>
					<MapPin aria-hidden="true" size={16} /> Москва и Подмосковье
				</div>
				<h1 className={styles.heroTitle} id="catalog-title">
					Поставщики для пекарен
				</h1>
				<p>
					Найдите муку, дрожжи и начинки, сравните условия и свяжитесь с
					поставщиком напрямую.
				</p>
				<a className={styles.heroAction} href="#catalog-browser">
					К каталогу <ArrowDown aria-hidden="true" size={16} />
				</a>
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
