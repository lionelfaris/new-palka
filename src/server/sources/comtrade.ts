import { z } from "zod";
import { PILOT_COUNTRIES } from "@/lib/contract";
import { fetchJson } from "./http";

const API = "https://comtradeapi.un.org/public/v1/preview/C/A/HS";

type PilotCountry = (typeof PILOT_COUNTRIES)[number];

/** Kode negara di Comtrade. Tidak selalu sama dengan ISO: Amerika Serikat 842, Prancis 251. */
const COUNTRY_CODE: Record<PilotCountry, number> = { GB: 826, NL: 528, SA: 682 };
const INDONESIA = 360;
const WORLD = 0;

const ResponseSchema = z.object({
  data: z.array(
    z.object({
      reporterCode: z.number().int(),
      partnerCode: z.number().int(),
      primaryValue: z.number().nullable(),
    }),
  ),
});

/** Nilai perdagangan setahun dalam US$. null berarti tidak dilaporkan, bukan nol. */
export type TradeValues = {
  country: PilotCountry;
  importsTotalUsd: number | null;
  importsFromIdUsd: number | null;
  exportsFromIdUsd: number | null;
};

function tradeUrl(params: { hs6: string; year: number; flow: "M" | "X"; reporters: number[]; partners: number[] }) {
  const query = new URLSearchParams({
    cmdCode: params.hs6,
    flowCode: params.flow,
    partnerCode: params.partners.join(","),
    period: String(params.year),
    reporterCode: params.reporters.join(","),
    partner2Code: "0",
    customsCode: "C00",
    motCode: "0",
  });
  return `${API}?${query}`;
}

/** Mengambil dua sisi catatan: impor menurut negara tujuan, dan ekspor menurut Indonesia. */
export async function fetchTradeValues(hs6: string, year: number): Promise<TradeValues[]> {
  const codes = PILOT_COUNTRIES.map((country) => COUNTRY_CODE[country]);

  const imports = ResponseSchema.parse(
    await fetchJson(tradeUrl({ hs6, year, flow: "M", reporters: codes, partners: [WORLD, INDONESIA] })),
  ).data;
  const exports = ResponseSchema.parse(
    await fetchJson(tradeUrl({ hs6, year, flow: "X", reporters: [INDONESIA], partners: codes })),
  ).data;

  return PILOT_COUNTRIES.map((country) => {
    const code = COUNTRY_CODE[country];
    const imported = (partner: number) =>
      imports.find((row) => row.reporterCode === code && row.partnerCode === partner)?.primaryValue ?? null;
    return {
      country,
      importsTotalUsd: imported(WORLD),
      importsFromIdUsd: imported(INDONESIA),
      exportsFromIdUsd: exports.find((row) => row.partnerCode === code)?.primaryValue ?? null,
    };
  });
}
