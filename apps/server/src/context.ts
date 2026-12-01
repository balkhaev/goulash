import type { Context as ApiContext } from "@goulash/api/context";
import type { Context as HonoContext } from "hono";
import { auth, db, findMoreSuppliers } from "./services";

export interface CreateContextOptions {
	context: HonoContext;
}

export async function createContext({ context }: CreateContextOptions) {
	const session = await auth.api.getSession({
		headers: context.req.raw.headers,
	});
	return {
		db,
		findMoreSuppliers,
		session,
	} satisfies ApiContext;
}

export type Context = Awaited<ReturnType<typeof createContext>>;
