-- Ditambahkan manual: drizzle-kit tidak membuat ekstensi. Dipakai indeks companies_name_trgm.
CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TABLE "companies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"normalized_name" text NOT NULL,
	"aliases" text[] DEFAULT '{}'::text[] NOT NULL,
	"country" text NOT NULL,
	"city" text,
	"postcode" text,
	"domain" text,
	"registry_source" text,
	"registry_id" text,
	"contact_email" text,
	"contact_url" text,
	"phone" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "companies_domain_key" UNIQUE("domain"),
	CONSTRAINT "companies_registry_source_registry_id_key" UNIQUE("registry_source","registry_id"),
	CONSTRAINT "companies_country_check" CHECK ("companies"."country" ~ '^[A-Z]{2}$')
);
--> statement-breakpoint
ALTER TABLE "companies" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "evidence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"type" text NOT NULL,
	"source_id" text NOT NULL,
	"url" text NOT NULL,
	"summary" text NOT NULL,
	"quote" text,
	"hs6" text,
	"matched_term" text,
	"base_points" smallint NOT NULL,
	"observed_on" date,
	"fetched_at" timestamp with time zone NOT NULL,
	"content_hash" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"invalid_reason" text,
	CONSTRAINT "evidence_company_id_type_url_hs6_key" UNIQUE NULLS NOT DISTINCT("company_id","type","url","hs6"),
	CONSTRAINT "evidence_type_check" CHECK ("evidence"."type" in ('customs_record', 'own_site_import', 'own_site_product', 'regulatory_register', 'trade_show', 'news', 'buy_request', 'directory')),
	CONSTRAINT "evidence_url_check" CHECK ("evidence"."url" ~ '^https?://'),
	CONSTRAINT "evidence_summary_check" CHECK (char_length("evidence"."summary") between 1 and 200),
	CONSTRAINT "evidence_quote_check" CHECK (char_length("evidence"."quote") <= 200),
	CONSTRAINT "evidence_base_points_check" CHECK ("evidence"."base_points" between 0 and 40),
	CONSTRAINT "evidence_status_check" CHECK ("evidence"."status" in ('pending', 'valid', 'invalid')),
	CONSTRAINT "evidence_invalid_reason_check" CHECK ("evidence"."status" <> 'invalid' or "evidence"."invalid_reason" is not null),
	CONSTRAINT "evidence_quote_required_check" CHECK ("evidence"."type" in ('customs_record', 'regulatory_register') or "evidence"."quote" is not null)
);
--> statement-breakpoint
ALTER TABLE "evidence" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "hs_codes" (
	"hs6" text PRIMARY KEY NOT NULL,
	"edition" text DEFAULT 'HS2022' NOT NULL,
	"description_en" text NOT NULL,
	"description_id" text,
	"neighbors" text[] DEFAULT '{}'::text[] NOT NULL,
	CONSTRAINT "hs_codes_hs6_check" CHECK ("hs_codes"."hs6" ~ '^[0-9]{6}$')
);
--> statement-breakpoint
ALTER TABLE "hs_codes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "importer_records" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "importer_records_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"source" text NOT NULL,
	"country" text NOT NULL,
	"external_id" text,
	"name" text NOT NULL,
	"normalized_name" text NOT NULL,
	"address" text,
	"city" text,
	"postcode" text,
	"hs6" text,
	"hs_full" text,
	"origin_country" text,
	"period" text NOT NULL,
	"is_person_suspected" boolean DEFAULT false NOT NULL,
	"imported_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "importer_records_row_key" UNIQUE NULLS NOT DISTINCT("source","external_id","name","hs_full","origin_country","period"),
	CONSTRAINT "importer_records_source_check" CHECK ("importer_records"."source" in ('hmrc_uk', 'cid_ca', 'fda_fsvp')),
	CONSTRAINT "importer_records_country_check" CHECK ("importer_records"."country" ~ '^[A-Z]{2}$'),
	CONSTRAINT "importer_records_period_check" CHECK ("importer_records"."period" ~ '^[0-9]{4}(-[0-9]{2})?$'),
	CONSTRAINT "importer_records_person_check" CHECK (not "importer_records"."is_person_suspected" or ("importer_records"."name" = '[perorangan]' and "importer_records"."normalized_name" = ''
        and "importer_records"."address" is null and "importer_records"."city" is null and "importer_records"."postcode" is null))
);
--> statement-breakpoint
ALTER TABLE "importer_records" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "market_stats" (
	"hs6" text NOT NULL,
	"country" text NOT NULL,
	"year" integer NOT NULL,
	"imports_total_usd" numeric(16, 2),
	"imports_from_id_usd" numeric(16, 2),
	"exports_from_id_usd" numeric(16, 2),
	"fetched_at" timestamp with time zone NOT NULL,
	CONSTRAINT "market_stats_pkey" PRIMARY KEY("hs6","country","year"),
	CONSTRAINT "market_stats_country_check" CHECK ("market_stats"."country" ~ '^[A-Z]{2}$'),
	CONSTRAINT "market_stats_year_check" CHECK ("market_stats"."year" between 2000 and 2100)
);
--> statement-breakpoint
ALTER TABLE "market_stats" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "opt_outs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"domain" text,
	"normalized_name" text,
	"country" text,
	"contact_email" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "opt_outs_target_check" CHECK ("opt_outs"."domain" is not null or ("opt_outs"."normalized_name" is not null and "opt_outs"."country" is not null))
);
--> statement-breakpoint
ALTER TABLE "opt_outs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "page_cache" (
	"url_hash" text PRIMARY KEY NOT NULL,
	"final_url" text NOT NULL,
	"http_status" integer NOT NULL,
	"text" text,
	"content_hash" text,
	"fetched_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "page_cache" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "risk_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"check_code" text NOT NULL,
	"result" text NOT NULL,
	"severity" smallint DEFAULT 0 NOT NULL,
	"detail" text NOT NULL,
	"source_url" text,
	"checked_at" timestamp with time zone NOT NULL,
	CONSTRAINT "risk_checks_company_id_check_code_key" UNIQUE("company_id","check_code"),
	CONSTRAINT "risk_checks_check_code_check" CHECK ("risk_checks"."check_code" in ('sanctions_name', 'registry_status', 'domain_age', 'email_domain', 'site_health', 'address_consistency', 'identity_conflict')),
	CONSTRAINT "risk_checks_result_check" CHECK ("risk_checks"."result" in ('ok', 'flag', 'unknown')),
	CONSTRAINT "risk_checks_severity_check" CHECK ("risk_checks"."severity" between 0 and 5),
	CONSTRAINT "risk_checks_flag_check" CHECK ("risk_checks"."result" = 'flag' or "risk_checks"."severity" = 0)
);
--> statement-breakpoint
ALTER TABLE "risk_checks" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sanctions_entries" (
	"list_id" text NOT NULL,
	"entry_id" text NOT NULL,
	"name" text NOT NULL,
	"normalized_name" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "sanctions_entries_pkey" PRIMARY KEY("list_id","entry_id","name"),
	CONSTRAINT "sanctions_entries_list_id_check" CHECK ("sanctions_entries"."list_id" in ('uk_sanctions', 'ofac'))
);
--> statement-breakpoint
ALTER TABLE "sanctions_entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "evidence" ADD CONSTRAINT "evidence_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "market_stats" ADD CONSTRAINT "market_stats_hs6_hs_codes_hs6_fk" FOREIGN KEY ("hs6") REFERENCES "public"."hs_codes"("hs6") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_checks" ADD CONSTRAINT "risk_checks_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "companies_name_trgm" ON "companies" USING gin ("normalized_name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "importer_records_lookup" ON "importer_records" USING btree ("country","hs6","period");--> statement-breakpoint
CREATE INDEX "page_cache_expiry" ON "page_cache" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "sanctions_entries_name" ON "sanctions_entries" USING btree ("normalized_name");