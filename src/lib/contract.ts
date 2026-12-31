// Kontrak data antara server (Maul) dan UI (Yermi). Perubahan harus disetujui berdua.
import { z } from "zod";

export const PILOT_COUNTRIES = ["GB", "NL", "SA"] as const;
export const MAX_RESULTS = 20;

// ---------- Kosakata bersama, nilainya sama dengan CHECK di database ----------
export const RoleSchema = z.enum([
  "importer_distributor", "wholesaler", "manufacturer_user",
  "retailer", "horeca", "agent_broker", "unknown",
]);
export const ProductMatchSchema = z.enum(["exact", "other_form", "same_hs6", "related"]);
export const EvidenceTypeSchema = z.enum([
  "customs_record", "own_site_import", "own_site_product", "regulatory_register",
  "trade_show", "news", "buy_request", "directory",
]);
export const RiskLevelSchema = z.enum(["low", "medium", "high", "unknown", "blocked"]);
export const RiskCheckCodeSchema = z.enum([
  "sanctions_name", "registry_status", "domain_age", "email_domain",
  "site_health", "address_consistency", "identity_conflict",
]);
export const RunStatusSchema = z.enum([
  "queued", "running", "review", "done", "partial", "failed", "cancelled",
]);
export const RunStageSchema = z.enum([
  "records", "queries", "search", "fetch", "extract", "validate", "merge", "risk", "score",
]);
export const FollowUpStatusSchema = z.enum([
  "new", "contacted", "replied", "sample", "negotiation", "won", "lost",
]);
export const CountrySchema = z.enum(PILOT_COUNTRIES);
export const Hs6Schema = z.string().regex(/^[0-9]{6}$/);

// ---------- Produk ----------
export const ProductInputSchema = z.object({
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000),
  originCity: z.string().trim().max(80).nullable(),
  capacityPerMonth: z.string().trim().max(80).nullable(),
  moq: z.string().trim().max(80).nullable(),
  certificates: z.array(z.string().trim().min(2).max(80)).max(10),
});
/** Untuk PATCH. Jangan beri .default() di ProductInputSchema, karena field yang tidak dikirim akan tertimpa. */
export const ProductPatchSchema = ProductInputSchema.partial();
export const ProductSchema = ProductInputSchema.extend({
  id: z.uuid(),
  hs6: Hs6Schema.nullable(),
  hsConfirmed: z.boolean(),
  createdAt: z.iso.datetime(),
});
export const HsSuggestionSchema = z.object({
  hs6: Hs6Schema,
  descriptionEn: z.string(),
  descriptionId: z.string().nullable(),
  reason: z.string().max(300),
  confidence: z.enum(["high", "medium", "low"]),
});
export const HsSuggestionsSchema = z.object({ items: z.array(HsSuggestionSchema).max(5) });
export const ConfirmHsSchema = z.object({ hs6: Hs6Schema });

// ---------- Pasar ----------
export const MarketRowSchema = z.object({
  country: z.string().regex(/^[A-Z]{2}$/),
  year: z.number().int(),
  importsTotalUsd: z.number().nullable(),
  importsFromIdUsd: z.number().nullable(),
  exportsFromIdUsd: z.number().nullable(),
  hasOfficialImporterList: z.boolean(),
  researchAvailable: z.boolean(),
  warnings: z.array(z.enum(["mirror_gap", "not_reported", "small_market", "consent_required"])),
});

// ---------- Riset ----------
export const StartRunSchema = z.object({ productId: z.uuid(), country: CountrySchema });
export const RunSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  country: CountrySchema,
  status: RunStatusSchema,
  stage: RunStageSchema.nullable(),
  counters: z.object({
    records: z.number().int(), searches: z.number().int(), pages: z.number().int(),
    candidates: z.number().int(), accepted: z.number().int(), rejected: z.number().int(),
  }),
  errorCode: z.string().nullable(),
  createdAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
});
export const ResultRowSchema = z.object({
  companyId: z.uuid(),
  name: z.string(),
  domain: z.string().nullable(),
  country: CountrySchema,
  city: z.string().nullable(),
  role: RoleSchema,
  productMatch: ProductMatchSchema,
  matchScore: z.number().int().min(0).max(100),
  riskLevel: RiskLevelSchema,
  topEvidence: z.object({ type: EvidenceTypeSchema, summary: z.string().max(200) }),
  evidenceCount: z.number().int().min(1),
  isSaved: z.boolean(),
});
export const RunResultsSchema = z.object({
  run: RunSchema,
  items: z.array(ResultRowSchema).max(MAX_RESULTS),
  /** Diisi bila hasil kurang dari MAX_RESULTS */
  shortfallReason: z.string().nullable(),
});

// ---------- Detail perusahaan ----------
export const EvidenceSchema = z.object({
  id: z.uuid(),
  type: EvidenceTypeSchema,
  url: z.url({ protocol: /^https?$/ }),
  sourceName: z.string(),
  /** Kalimat buatan sistem, misalnya "Mengimpor kode 4402.20 di 7 bulan berbeda, terakhir Oktober 2026" */
  summary: z.string().min(1).max(200),
  quote: z.string().max(200).nullable(),
  observedOn: z.iso.date().nullable(),
  fetchedAt: z.iso.datetime(),
});
export const RiskCheckSchema = z.object({
  code: RiskCheckCodeSchema,
  result: z.enum(["ok", "flag", "unknown"]),
  severity: z.number().int().min(0).max(5),
  detail: z.string(),
  sourceUrl: z.url({ protocol: /^https?$/ }).nullable(),
});
export const ScorePartsSchema = z.object({
  evidence: z.number().int().min(0).max(40),
  product: z.number().int().min(0).max(20),
  role: z.number().int().min(0).max(15),
  recency: z.number().int().min(0).max(10),
  contact: z.number().int().min(0).max(10),
  indonesia: z.number().int().min(0).max(5),
});
export const CompanyDetailSchema = ResultRowSchema.extend({
  scoreParts: ScorePartsSchema,
  evidence: z.array(EvidenceSchema).min(1),
  riskChecks: z.array(RiskCheckSchema),
  contactEmail: z.email().nullable(),
  contactUrl: z.url({ protocol: /^https?$/ }).nullable(),
  phone: z.string().nullable(),
});

// ---------- Kurasi ----------
export const REJECT_REASONS = [
  "not_a_buyer", "wrong_product", "wrong_country", "evidence_unclear",
  "duplicate", "inactive", "suspicious", "other",
] as const;
export const ReviewStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const ReviewQueueItemSchema = z.object({
  runId: z.uuid(),
  productName: z.string(),
  country: CountrySchema,
  createdAt: z.iso.datetime(),
  pending: z.number().int().min(0),
  total: z.number().int().min(0),
});
export const RejectionSchema = z.object({
  rule: z.string().regex(/^V(0[1-9]|1[01])$/),
  company: z.string(),
  expected: z.string(),
  found: z.string(),
  quote: z.string().nullable(),
  url: z.url({ protocol: /^https?$/ }).nullable(),
  action: z.enum(["evidence_dropped", "company_rejected", "email_dropped", "company_held"]),
});
export const ReviewItemSchema = CompanyDetailSchema.extend({
  reviewStatus: ReviewStatusSchema,
  reviewReason: z.string().nullable(),
  possibleDuplicate: z.object({ companyId: z.uuid(), name: z.string() }).nullable(),
});
export const ReviewRunSchema = z.object({
  run: RunSchema,
  productName: z.string(),
  items: z.array(ReviewItemSchema),
  rejections: z.array(RejectionSchema),
});
export const ReviewInputSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approved") }),
  z.object({
    decision: z.literal("rejected"),
    reason: z.enum(REJECT_REASONS),
    note: z.string().trim().max(500).optional(),
  }),
]);

// ---------- Tindak lanjut ----------
export const FollowUpCreateSchema = z.object({ companyId: z.uuid(), productId: z.uuid() });
export const FollowUpUpdateSchema = z
  .object({
    status: FollowUpStatusSchema.optional(),
    lostReason: z.string().trim().min(3).max(200).optional(),
    note: z.string().trim().max(2000).optional(),
    nextActionOn: z.iso.date().nullable().optional(),
  })
  .refine((v) => v.status !== "lost" || !!v.lostReason, {
    message: "Isi alasan bila statusnya gagal",
    path: ["lostReason"],
  });
export const FollowUpSchema = z.object({
  id: z.uuid(),
  company: ResultRowSchema.pick({ companyId: true, name: true, domain: true, country: true, riskLevel: true }),
  productId: z.uuid(),
  status: FollowUpStatusSchema,
  lostReason: z.string().nullable(),
  note: z.string(),
  nextActionOn: z.iso.date().nullable(),
  updatedAt: z.iso.datetime(),
});

// ---------- Draf email ----------
export const EmailDraftRequestSchema = z.object({ lang: z.enum(["en", "nl", "ar"]) });
export const EmailDraftSchema = z.object({
  id: z.uuid(),
  subject: z.string().max(120),
  body: z.string().max(2500),
  countryNotice: z.string(),
  missingFacts: z.array(z.string()),
});

// ---------- Kuota, permintaan hapus, error ----------
export const QuotaSchema = z.object({
  runsUsed: z.number().int(), runsLimit: z.number().int(),
  draftsUsed: z.number().int(), draftsLimit: z.number().int(),
  resetsAt: z.iso.datetime(),
});
export const OptOutRequestSchema = z.object({
  companyName: z.string().trim().min(2).max(200),
  country: z.string().regex(/^[A-Z]{2}$/),
  domain: z.string().trim().toLowerCase().max(253).nullable(),
  contactEmail: z.email(),
});
export const ErrorCodeSchema = z.enum([
  "INVALID_INPUT",      // 400
  "UNAUTHORIZED",       // 401
  "FORBIDDEN",          // 403, hanya untuk halaman kurator
  "NOT_FOUND",          // 404, termasuk data milik orang lain
  "HS_NOT_CONFIRMED",   // 409
  "RUN_ALREADY_ACTIVE", // 409
  "QUOTA_EXCEEDED",     // 429
  "BUDGET_EXCEEDED",    // 503, batas biaya harian aplikasi tercapai
  "PROVIDER_BUSY",      // 503
  "INTERNAL",           // 500
]);
export const ApiErrorSchema = z.object({
  error: z.object({ code: ErrorCodeSchema, message: z.string() }),
});

export type ProductInput = z.infer<typeof ProductInputSchema>;
export type ProductPatch = z.infer<typeof ProductPatchSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type MarketRow = z.infer<typeof MarketRowSchema>;
export type Run = z.infer<typeof RunSchema>;
export type ResultRow = z.infer<typeof ResultRowSchema>;
export type CompanyDetail = z.infer<typeof CompanyDetailSchema>;
export type ReviewRun = z.infer<typeof ReviewRunSchema>;
export type FollowUp = z.infer<typeof FollowUpSchema>;
export type EmailDraft = z.infer<typeof EmailDraftSchema>;
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;
