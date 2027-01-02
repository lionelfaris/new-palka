import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { databaseUrl } from "@/lib/env";
import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

// Disimpan di globalThis supaya pnpm dev tidak membuka koneksi baru setiap kali kode berubah.
const store = globalThis as { kairouDb?: Database };

/** Koneksi dibuat saat pertama dipakai. Hanya untuk server. */
export function getDb(): Database {
  // Transaction pooler Supabase (port 6543) tidak mendukung prepared statement.
  store.kairouDb ??= drizzle(postgres(databaseUrl("DATABASE_URL"), { prepare: false, max: 1 }), { schema });
  return store.kairouDb;
}
