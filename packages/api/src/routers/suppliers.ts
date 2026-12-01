import { publicProcedure, router } from "../index";
import { listSuppliers } from "../suppliers/catalog";
import { supplierFilters } from "../suppliers/model";

export const suppliersRouter = router({
	findMore: publicProcedure
		.input(supplierFilters)
		.mutation(({ input, ctx }) => ctx.findMoreSuppliers(input)),
	list: publicProcedure
		.input(supplierFilters)
		.query(({ input }) => listSuppliers(input)),
});
