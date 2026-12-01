import { createLiveSupplierSearch } from "@goulash/api/suppliers/live";
import { createAuth } from "@goulash/auth";
import { createDb } from "@goulash/db";

import { ENV } from "./env.server";

export const db = createDb(ENV);
export const auth = createAuth(ENV, db);

export const findMoreSuppliers = createLiveSupplierSearch({
	folderId: ENV.YANDEX_FOLDER_ID,
	modelKey: ENV.YANDEX_MODEL_API_KEY,
	searchKey: ENV.YANDEX_SEARCH_API_KEY,
});
