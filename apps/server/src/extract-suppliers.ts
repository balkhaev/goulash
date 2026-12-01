import { readFile } from "node:fs/promises";
import { sourceDocument } from "@goulash/api/suppliers/model";
import { extractSuppliers } from "@goulash/api/suppliers/yandex";
import { z } from "zod";

import { ENV } from "./env.server";

const [, , file] = process.argv;
if (!file) {
	throw new Error("Usage: bun run suppliers:extract <sources.json>");
}
const documents = z
	.array(sourceDocument)
	.min(1)
	.max(10)
	.parse(JSON.parse(await readFile(file, "utf8")));
const suppliers = await extractSuppliers(
	{ folderId: ENV.YANDEX_FOLDER_ID, modelKey: ENV.YANDEX_MODEL_API_KEY },
	documents
);
process.stdout.write(`${JSON.stringify(suppliers, null, 2)}\n`);
