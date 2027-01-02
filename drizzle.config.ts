import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./src/lib/env";

// drizzle-kit tidak membaca .env.local sendiri.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// Membuat berkas migrasi tidak butuh database, jadi alamatnya baru diminta oleh perintah lain.
const offline = process.argv.includes("generate") || process.argv.includes("check");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  ...(offline ? {} : { dbCredentials: { url: databaseUrl("DATABASE_MIGRATION_URL") } }),
});
