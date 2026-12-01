import { listSuppliers } from "@goulash/api/suppliers/catalog";
import type { SupplierFilters } from "@goulash/api/suppliers/model";

import { SupplierDirectory } from "./supplier-directory";

const initialFilters = {
	category: "flour",
	region: "moscow",
} satisfies SupplierFilters;

export default function Home() {
	return (
		<SupplierDirectory
			initialFilters={initialFilters}
			initialSuppliers={listSuppliers(initialFilters)}
		/>
	);
}
