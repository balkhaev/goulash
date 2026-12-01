import type { Session } from "@goulash/auth";
import type { Database } from "@goulash/db";

export type Context = {
  session: Session | null;
  db: Database;
};
