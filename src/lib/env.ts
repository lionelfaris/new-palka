import { z } from "zod";

// Variabel database diperiksa saat dipakai, bukan saat aplikasi mulai. Halaman yang ada belum memakai database,
// jadi pnpm dev tetap jalan tanpa .env.local. Jadikan wajib setelah ada halaman yang membutuhkannya.

const PostgresUrl = z.url({ protocol: /^postgres(ql)?$/ });

type DatabaseVariable = "DATABASE_URL" | "DATABASE_MIGRATION_URL";

/** Alamat database dengan SSL. Pesan error-nya sengaja tidak memuat alamatnya, karena di dalamnya ada password. */
export function databaseUrl(name: DatabaseVariable, env: Record<string, string | undefined> = process.env): string {
  const value = env[name]?.trim();
  if (!value) throw new Error(`${name} belum diisi. Lihat .env.example, lalu isi di .env.local.`);
  if (!PostgresUrl.safeParse(value).success) {
    throw new Error(
      `${name} bukan alamat Postgres yang benar. Salin lagi dari tombol Connect di Supabase. ` +
        "Kalau password-nya memuat tanda seperti @, #, atau /, tulis dalam bentuk persen, misalnya %40 untuk @.",
    );
  }
  const url = new URL(value);
  url.searchParams.set("sslmode", "require");
  return url.toString();
}
