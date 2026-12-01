import { listSuppliers } from "@goulash/api/suppliers/catalog";
import {
	type Supplier,
	type SupplierFilters,
	supplierFilters,
} from "@goulash/api/suppliers/model";

type Category = SupplierFilters["category"];
type Region = SupplierFilters["region"];

const recommendations = {
	fillings: {
		reason: "Термостабильная начинка для пробной выпечки.",
		supplierId: "dvemorkovki.ru",
	},
	flour: {
		reason: "Пшеничная мука для регулярной выпечки.",
		supplierId: "grossfood.ru",
	},
	yeast: {
		reason: "Сухие дрожжи для теста с сахаром до 10% от массы муки.",
		supplierId: "prodservice.shop",
	},
} satisfies Record<Category, { reason: string; supplierId: string }>;

export interface RecommendedOffer {
	category: Category;
	product: string;
	reason: string;
	supplier: Supplier;
}

export function listRecommendedOffers(region: Region): RecommendedOffer[] {
	return supplierFilters.shape.category.options.flatMap((category) => {
		const { reason, supplierId } = recommendations[category];
		const supplier = listSuppliers({ category, region }).find(
			(item) => item.id === supplierId
		);
		if (!supplier?.packQuote) {
			return [];
		}

		return [{ category, product: supplier.packQuote.label, reason, supplier }];
	});
}
