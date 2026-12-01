import { listSuppliers } from "./catalog";
import {
	type LiveSearchResult,
	type SupplierFilters,
	supplierDomain,
} from "./model";
import { searchOsmSuppliers } from "./osm";
import { extractSuppliers, searchYandex, type YandexConfig } from "./yandex";

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_DELAY_MS = 5 * 60 * 1000;
const DAILY_LIMIT = 18;

interface CachedResult {
	expiresAt: number;
	result: LiveSearchResult;
}
interface Dependencies {
	now?: () => number;
	request?: typeof fetch;
}

export function createLiveSupplierSearch(
	config: YandexConfig,
	{ request = fetch, now = Date.now }: Dependencies = {}
) {
	const cache = new Map<string, CachedResult>();
	const pending = new Map<string, Promise<LiveSearchResult>>();
	let startedAt: number[] = [];
	const source = config.folderId && config.searchKey ? "yandex" : "osm";

	function empty(status: LiveSearchResult["status"]): LiveSearchResult {
		return { links: [], source, status, suppliers: [] };
	}

	async function find(filters: SupplierFilters): Promise<LiveSearchResult> {
		if (source === "osm") {
			return {
				...empty("complete"),
				...(await searchOsmSuppliers(filters, request)),
			};
		}

		const knownDomains = new Set(
			listSuppliers(filters).map((supplier) => supplier.id)
		);
		const documents = await searchYandex(config, filters, request);
		const fresh = documents.filter((document) => {
			const domain = supplierDomain(document.url);
			if (knownDomains.has(domain)) {
				return false;
			}
			knownDomains.add(domain);
			return true;
		});

		if (fresh.length === 0) {
			return empty("complete");
		}

		try {
			const suppliers = await extractSuppliers(config, fresh, request);
			if (suppliers.length > 0) {
				return { ...empty("complete"), suppliers };
			}
		} catch (error) {
			console.warn(
				"Supplier extraction unavailable",
				error instanceof Error ? error.name : "UnknownError"
			);
		}

		return {
			links: fresh.map(({ title, url }) => ({ title, url })),
			source,
			status: "links",
			suppliers: [],
		};
	}

	return function findMore(
		filters: SupplierFilters
	): Promise<LiveSearchResult> {
		const key = `${filters.category}/${filters.region}`;
		const time = now();
		const cached = cache.get(key);
		if (cached && cached.expiresAt > time) {
			return Promise.resolve(cached.result);
		}

		const inProgress = pending.get(key);
		if (inProgress) {
			return inProgress;
		}

		startedAt = startedAt.filter((started) => time - started < DAY_MS);
		if (startedAt.length >= DAILY_LIMIT) {
			return Promise.resolve(empty("limited"));
		}
		startedAt.push(time);

		const job = find(filters)
			.catch((error: unknown) => {
				console.warn(
					"Supplier web search unavailable",
					error instanceof Error ? error.name : "UnknownError"
				);
				return empty("error");
			})
			.then((result) => {
				const fullResult =
					result.status === "complete" &&
					(result.source !== "osm" || result.mapScope === "region");
				const ttl = fullResult ? DAY_MS : RETRY_DELAY_MS;
				cache.set(key, { expiresAt: now() + ttl, result });
				return result;
			})
			.finally(() => {
				pending.delete(key);
			});
		pending.set(key, job);
		return job;
	};
}
