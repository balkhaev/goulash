import { listSuppliers } from "@goulash/api/suppliers/catalog";
import type { SupplierFilters } from "@goulash/api/suppliers/model";
import { Golos_Text, Lora } from "next/font/google";

import { SupplierDirectory } from "@/components/suppliers/directory";
import { listPurchaseOffers } from "@/components/suppliers/market/purchase-offers";
import { listRecommendedOffers } from "@/components/suppliers/recommended-offers";

const sans = Golos_Text({
	subsets: ["cyrillic", "latin"],
	variable: "--font-directory-sans",
});

const serif = Lora({
	subsets: ["cyrillic", "latin"],
	variable: "--font-directory-serif",
});

const initialFilters = {
	category: "flour",
	region: "moscow",
} satisfies SupplierFilters;

export default function Home() {
	return (
		<div className={`${sans.variable} ${serif.variable}`}>
			<SupplierDirectory
				initialFilters={initialFilters}
				initialSuppliers={listSuppliers(initialFilters)}
				purchaseOffers={{
					moscow: listPurchaseOffers("moscow"),
					oblast: listPurchaseOffers("oblast"),
				}}
				recommendations={{
					moscow: listRecommendedOffers("moscow"),
					oblast: listRecommendedOffers("oblast"),
				}}
			/>
		</div>
	);
}
