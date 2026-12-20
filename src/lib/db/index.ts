import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

// Заглушка нужна только чтобы сборка проходила без базы: запросы без DATABASE_URL не выполняются.
const url = process.env.DATABASE_URL ?? "postgresql://build:build@localhost:5432/build";

export const db = drizzle(neon(url), { schema });
