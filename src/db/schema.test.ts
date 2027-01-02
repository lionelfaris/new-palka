import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "./schema";

// Postgres sungguhan yang berjalan di dalam test, tanpa internet. Migrasinya sama dengan yang dijalankan di Supabase.
const client = new PGlite({ extensions: { pg_trgm } });
const db = drizzle(client, { schema });

const now = new Date("2027-01-02T00:00:00Z");
const record = {
  source: "hmrc_uk" as const,
  country: "GB",
  externalId: "1",
  name: "CONTOH CHARCOAL LTD",
  normalizedName: "contoh charcoal",
  hs6: "440220",
  period: "2026-10",
};

/** Nama batasan yang menolak perintah ini. */
async function rejectedBy(query: PromiseLike<unknown>): Promise<string | undefined> {
  try {
    await query;
  } catch (error) {
    return ((error as Error).cause as { constraint?: string } | undefined)?.constraint;
  }
  throw new Error("Seharusnya ditolak database");
}

async function addCompany(name: string) {
  const [company] = await db
    .insert(schema.companies)
    .values({ name, normalizedName: name.toLowerCase(), country: "GB" })
    .returning();
  return company.id;
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "src/db/migrations" });
}, 60_000);
afterAll(() => client.close());

describe("migrasi", () => {
  it("menyalakan RLS di semua tabel", async () => {
    const { rows } = await client.query<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace",
    );
    expect(rows).toHaveLength(9);
    expect(rows.filter((row) => !row.relrowsecurity)).toEqual([]);
  });

  it("aman dijalankan dua kali", async () => {
    await expect(migrate(db, { migrationsFolder: "src/db/migrations" })).resolves.not.toThrow();
  });
});

describe("importer_records", () => {
  it("menolak baris yang sama, juga kalau kolom kosongnya sama", async () => {
    await db.insert(schema.importerRecords).values(record);
    expect(await rejectedBy(db.insert(schema.importerRecords).values(record))).toBe("importer_records_row_key");
  });

  it("menolak nama perorangan, tetapi menerima barisnya tanpa nama", async () => {
    const person = { ...record, externalId: "2", isPersonSuspected: true };
    expect(await rejectedBy(db.insert(schema.importerRecords).values(person))).toBe("importer_records_person_check");

    const hidden = { ...person, name: "[perorangan]", normalizedName: "" };
    expect(await rejectedBy(db.insert(schema.importerRecords).values({ ...hidden, postcode: "M1 1AA" }))).toBe(
      "importer_records_person_check",
    );
    await expect(db.insert(schema.importerRecords).values(hidden)).resolves.toBeDefined();
  });
});

describe("evidence", () => {
  it("mewajibkan kutipan untuk bukti dari situs, tetapi tidak untuk catatan resmi", async () => {
    const companyId = await addCompany("Contoh Bukti Ltd");
    const base = { companyId, sourceId: "x", url: "https://contoh.example/", summary: "Contoh", fetchedAt: now };
    const fromSite = { ...base, type: "own_site_import" as const, basePoints: 28 };

    expect(await rejectedBy(db.insert(schema.evidence).values(fromSite))).toBe("evidence_quote_required_check");
    await db.insert(schema.evidence).values({ ...fromSite, quote: "We import charcoal." });
    await db.insert(schema.evidence).values({ ...base, type: "customs_record", basePoints: 40 });
    expect(await db.$count(schema.evidence)).toBe(2);
  });

  it("ikut terhapus bersama perusahaannya", async () => {
    await db.delete(schema.companies);
    expect(await db.$count(schema.evidence)).toBe(0);
  });
});

describe("tabel lain", () => {
  it("menolak kode HS yang bukan enam angka", async () => {
    expect(await rejectedBy(db.insert(schema.hsCodes).values({ hs6: "4402.20", descriptionEn: "x" }))).toBe(
      "hs_codes_hs6_check",
    );
  });

  it("menolak nilai risiko tanpa temuan", async () => {
    const companyId = await addCompany("Contoh Risiko Ltd");
    const check = { companyId, checkCode: "domain_age" as const, detail: "Contoh", checkedAt: now };
    expect(await rejectedBy(db.insert(schema.riskChecks).values({ ...check, result: "ok", severity: 3 }))).toBe(
      "risk_checks_flag_check",
    );
  });

  it("menolak permintaan hapus tanpa sasaran", async () => {
    expect(await rejectedBy(db.insert(schema.optOuts).values({ normalizedName: "contoh" }))).toBe(
      "opt_outs_target_check",
    );
  });
});
