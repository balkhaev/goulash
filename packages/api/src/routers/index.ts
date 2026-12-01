import { protectedProcedure, publicProcedure, router } from "../index";

import { suppliersRouter } from "./suppliers";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => "OK"),
	privateData: protectedProcedure.query(({ ctx }) => ({
		message: "This is private",
		user: ctx.session.user,
	})),
	suppliers: suppliersRouter,
});
export type AppRouter = typeof appRouter;
