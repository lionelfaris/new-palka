import { type SQL, sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { z } from "zod";
// Jalur relatif, karena berkas ini juga dibaca drizzle-kit di luar Next.js.
import { EvidenceTypeSchema, RiskCheckCodeSchema } from "../lib/contract";

// Terjemahan SPEC.md Lampiran A. Nama, batasan, dan indeksnya harus tetap sama.
// Baru tabel yang tidak bergantung pada user. Tabel login, produk, riset, dan tindak lanjut menyusul di migrasi berikutnya.
// RLS dinyalakan tanpa policy: Data API Supabase tidak bisa membaca apa pun, sedangkan server kita masuk sebagai
// pemilik tabel sehingga tidak terhalang.

const moment = (name: string) => timestamp(name, { withTimezone: true });
const textList = (name: string) => text(name).array().notNull().default(sql`'{}'::text[]`);
const oneOf = (column: AnyPgColumn, values: readonly string[]): SQL =>
  sql`${column} in (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;
const isCountry = (column: AnyPgColumn): SQL => sql`${column} ~ '^[A-Z]{2}$'`;

// ---------- Komoditas dan pasar ----------
export const hsCodes = pgTable(
  "hs_codes",
  {
    hs6: text("hs6").primaryKey(),
    edition: text("edition").notNull().default("HS2022"),
    descriptionEn: text("description_en").notNull(),
    descriptionId: text("description_id"),
    /** Kode mirip yang sering tertukar. */
    neighbors: textList("neighbors"),
  },
  (t) => [check("hs_codes_hs6_check", sql`${t.hs6} ~ '^[0-9]{6}$'`)],
).enableRLS();

export const marketStats = pgTable(
  "market_stats",
  {
    hs6: text("hs6")
      .notNull()
      .references(() => hsCodes.hs6),
    country: text("country").notNull(),
    year: integer("year").notNull(),
    /** Dilaporkan negara tujuan. */
    importsTotalUsd: numeric("imports_total_usd", { precision: 16, scale: 2 }),
    /** Dilaporkan negara tujuan. */
    importsFromIdUsd: numeric("imports_from_id_usd", { precision: 16, scale: 2 }),
    /** Dilaporkan Indonesia. */
    exportsFromIdUsd: numeric("exports_from_id_usd", { precision: 16, scale: 2 }),
    fetchedAt: moment("fetched_at").notNull(),
  },
  (t) => [
    primaryKey({ name: "market_stats_pkey", columns: [t.hs6, t.country, t.year] }),
    check("market_stats_country_check", isCountry(t.country)),
    check("market_stats_year_check", sql`${t.year} between 2000 and 2100`),
  ],
).enableRLS();

// ---------- Importir dari daftar resmi ----------
export const importerRecords = pgTable(
  "importer_records",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    source: text("source", { enum: ["hmrc_uk", "cid_ca", "fda_fsvp"] }).notNull(),
    country: text("country").notNull(),
    externalId: text("external_id"),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    address: text("address"),
    city: text("city"),
    postcode: text("postcode"),
    /** Kosong kalau sumbernya tidak memuat kode produk. */
    hs6: text("hs6"),
    /** CN8 atau HS10. */
    hsFull: text("hs_full"),
    /** Kosong kalau sumbernya tidak memuat negara asal. */
    originCountry: text("origin_country"),
    period: text("period").notNull(),
    isPersonSuspected: boolean("is_person_suspected").notNull().default(false),
    importedAt: moment("imported_at").notNull().defaultNow(),
  },
  (t) => [
    unique("importer_records_row_key")
      .on(t.source, t.externalId, t.name, t.hsFull, t.originCountry, t.period)
      .nullsNotDistinct(),
    check("importer_records_source_check", oneOf(t.source, ["hmrc_uk", "cid_ca", "fda_fsvp"])),
    check("importer_records_country_check", isCountry(t.country)),
    check("importer_records_period_check", sql`${t.period} ~ '^[0-9]{4}(-[0-9]{2})?$'`),
    // Nama perorangan tidak disimpan, cukup nomor barisnya supaya jumlah importir tetap benar.
    check(
      "importer_records_person_check",
      sql`not ${t.isPersonSuspected} or (${t.name} = '[perorangan]' and ${t.normalizedName} = ''
        and ${t.address} is null and ${t.city} is null and ${t.postcode} is null)`,
    ),
    index("importer_records_lookup").on(t.country, t.hs6, t.period),
  ],
).enableRLS();

// ---------- Calon pembeli dan buktinya ----------
export const companies = pgTable(
  "companies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    aliases: textList("aliases"),
    country: text("country").notNull(),
    city: text("city"),
    postcode: text("postcode"),
    /** Domain terdaftar, huruf kecil. */
    domain: text("domain").unique("companies_domain_key"),
    registrySource: text("registry_source"),
    registryId: text("registry_id"),
    /** Hanya alamat umum perusahaan, bukan milik perorangan. */
    contactEmail: text("contact_email"),
    contactUrl: text("contact_url"),
    phone: text("phone"),
    createdAt: moment("created_at").notNull().defaultNow(),
    updatedAt: moment("updated_at").notNull().defaultNow(),
  },
  (t) => [
    unique("companies_registry_source_registry_id_key").on(t.registrySource, t.registryId),
    check("companies_country_check", isCountry(t.country)),
    index("companies_name_trgm").using("gin", t.normalizedName.op("gin_trgm_ops")),
  ],
).enableRLS();

export const evidence = pgTable(
  "evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    type: text("type").$type<z.infer<typeof EvidenceTypeSchema>>().notNull(),
    sourceId: text("source_id").notNull(),
    url: text("url").notNull(),
    /** Kalimat buatan sistem untuk UI. */
    summary: text("summary").notNull(),
    quote: text("quote"),
    hs6: text("hs6"),
    matchedTerm: text("matched_term"),
    /** Dari tabel di SPEC.md bagian 7.3. */
    basePoints: smallint("base_points").notNull(),
    /** Kapan peristiwanya terjadi. */
    observedOn: date("observed_on"),
    /** Kapan kita mengambilnya. */
    fetchedAt: moment("fetched_at").notNull(),
    contentHash: text("content_hash"),
    status: text("status", { enum: ["pending", "valid", "invalid"] }).notNull().default("pending"),
    invalidReason: text("invalid_reason"),
  },
  (t) => [
    unique("evidence_company_id_type_url_hs6_key").on(t.companyId, t.type, t.url, t.hs6).nullsNotDistinct(),
    check("evidence_type_check", oneOf(t.type, EvidenceTypeSchema.options)),
    check("evidence_url_check", sql`${t.url} ~ '^https?://'`),
    check("evidence_summary_check", sql`char_length(${t.summary}) between 1 and 200`),
    check("evidence_quote_check", sql`char_length(${t.quote}) <= 200`),
    check("evidence_base_points_check", sql`${t.basePoints} between 0 and 40`),
    check("evidence_status_check", oneOf(t.status, ["pending", "valid", "invalid"])),
    check("evidence_invalid_reason_check", sql`${t.status} <> 'invalid' or ${t.invalidReason} is not null`),
    check(
      "evidence_quote_required_check",
      sql`${t.type} in ('customs_record', 'regulatory_register') or ${t.quote} is not null`,
    ),
  ],
).enableRLS();

export const riskChecks = pgTable(
  "risk_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    checkCode: text("check_code").$type<z.infer<typeof RiskCheckCodeSchema>>().notNull(),
    result: text("result", { enum: ["ok", "flag", "unknown"] }).notNull(),
    severity: smallint("severity").notNull().default(0),
    detail: text("detail").notNull(),
    sourceUrl: text("source_url"),
    checkedAt: moment("checked_at").notNull(),
  },
  (t) => [
    unique("risk_checks_company_id_check_code_key").on(t.companyId, t.checkCode),
    check("risk_checks_check_code_check", oneOf(t.checkCode, RiskCheckCodeSchema.options)),
    check("risk_checks_result_check", oneOf(t.result, ["ok", "flag", "unknown"])),
    check("risk_checks_severity_check", sql`${t.severity} between 0 and 5`),
    check("risk_checks_flag_check", sql`${t.result} = 'flag' or ${t.severity} = 0`),
  ],
).enableRLS();

// ---------- Pendukung ----------
export const pageCache = pgTable(
  "page_cache",
  {
    urlHash: text("url_hash").primaryKey(),
    finalUrl: text("final_url").notNull(),
    httpStatus: integer("http_status").notNull(),
    text: text("text"),
    contentHash: text("content_hash"),
    fetchedAt: moment("fetched_at").notNull(),
    /** Paling lama 30 hari. */
    expiresAt: moment("expires_at").notNull(),
  },
  (t) => [index("page_cache_expiry").on(t.expiresAt)],
).enableRLS();

export const sanctionsEntries = pgTable(
  "sanctions_entries",
  {
    listId: text("list_id", { enum: ["uk_sanctions", "ofac"] }).notNull(),
    entryId: text("entry_id").notNull(),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    updatedAt: moment("updated_at").notNull(),
  },
  (t) => [
    primaryKey({ name: "sanctions_entries_pkey", columns: [t.listId, t.entryId, t.name] }),
    check("sanctions_entries_list_id_check", oneOf(t.listId, ["uk_sanctions", "ofac"])),
    index("sanctions_entries_name").on(t.normalizedName),
  ],
).enableRLS();

export const optOuts = pgTable(
  "opt_outs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    domain: text("domain"),
    normalizedName: text("normalized_name"),
    country: text("country"),
    /** Dihapus setelah permintaannya selesai. */
    contactEmail: text("contact_email"),
    requestedAt: moment("requested_at").notNull().defaultNow(),
    /** Kosong berarti belum diperiksa admin. */
    resolvedAt: moment("resolved_at"),
  },
  (t) => [
    check(
      "opt_outs_target_check",
      sql`${t.domain} is not null or (${t.normalizedName} is not null and ${t.country} is not null)`,
    ),
  ],
).enableRLS();
