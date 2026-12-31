import { cacheLife } from "next/cache";
import { fetchCommodities } from "@/server/sources/hmrc";
import { rankCandidates, type HsCandidate } from "./rank";

/** Calon kode HS dari uraian resmi. AI hanya boleh memilih dari daftar ini, tidak boleh mengarang kode. */
export async function searchHsCodes(keywords: string[]): Promise<HsCandidate[]> {
  "use cache";
  cacheLife("weeks");

  return rankCandidates(await fetchCommodities(keywords), keywords);
}
