import type { Session } from "@goulash/auth";
import type { Database } from "@goulash/db";

import type { createLiveSupplierSearch } from "./suppliers/live";

export interface Context {
	db: Database;
	findMoreSuppliers: ReturnType<typeof createLiveSupplierSearch>;
	session: Session | null;
}
