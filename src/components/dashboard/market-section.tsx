import type { Product } from "@/lib/app";
import type { MarketRow } from "@/lib/contract";
import { formatRatio, formatUsd } from "@/lib/format";
import { getMarkets } from "@/server/markets";
import { mirrorRatio } from "@/server/markets/rows";
import { SourceLine } from "./source-line";

const COUNTRY_NAME: Record<string, string> = { GB: "Inggris", NL: "Belanda", SA: "Arab Saudi" };
const listFormat = new Intl.ListFormat("id-ID");

export async function MarketSection({ product }: { product: Product }) {
  const { rows, fetchedAt } = await getMarkets(product.hs6);
  const year = Math.max(...rows.map((row) => row.year));
  // Satu skala untuk semua negara, supaya panjang batangnya bisa dibandingkan.
  const scaleMax = Math.max(
    1,
    ...rows.flatMap((row) => [row.importsTotalUsd ?? 0, row.importsFromIdUsd ?? 0, row.exportsFromIdUsd ?? 0]),
  );

  const withoutList = rows.filter((row) => !row.hasOfficialImporterList).map((row) => COUNTRY_NAME[row.country]);

  return (
    <section>
      <h1 className="text-2xl leading-tight font-extrabold text-midnight sm:text-[2rem]">
        Nilai pasar {product.inSentence}, {year}
      </h1>
      <div className="mt-5 grid gap-x-10 @compact:grid-cols-3">
        {rows.map((row) => (
          <Market key={row.country} row={row} latestYear={year} scaleMax={scaleMax} />
        ))}
      </div>
      {withoutList.length > 0 && (
        <p className="max-w-prose border-t border-pasir pt-3 text-sm">
          Nama importirnya baru bisa ditampilkan untuk Inggris. Kami belum menemukan daftar yang terbuka untuk{" "}
          {listFormat.format(withoutList)}.
        </p>
      )}
      <SourceLine source="comtrade" fetchedAt={fetchedAt} />
    </section>
  );
}

function Market({ row, latestYear, scaleMax }: { row: MarketRow; latestYear: number; scaleMax: number }) {
  const name = COUNTRY_NAME[row.country] ?? row.country;
  return (
    <article className="border-t-[1.5px] border-midnight pt-3 pb-7">
      <h2 className="text-lg font-bold text-midnight">
        {name}
        {row.year < latestYear && `, angka ${row.year}`}
      </h2>
      <dl className="mt-1">
        <Bar label="Impor dari semua negara" value={row.importsTotalUsd} max={scaleMax} look="bg-edge" />
        <Bar label="Impor dari Indonesia" value={row.importsFromIdUsd} max={scaleMax} look="bg-midnight" />
        <Bar label="Ekspor Indonesia ke sana" value={row.exportsFromIdUsd} max={scaleMax} look="border-2 border-midnight" />
      </dl>
      {row.warnings.includes("mirror_gap") && (
        <p className="mt-4 rounded-card bg-coral-soft px-4 py-3 text-sm">
          Dua angka terakhir seharusnya mirip, tetapi bedanya {formatRatio(mirrorRatio(row) ?? 0)} kali. Bisa karena
          barang transit atau kodenya berbeda.
        </p>
      )}
    </article>
  );
}

/** Batang penuh: dicatat negara tujuan. Batang berongga: dicatat Indonesia, untuk arus barang yang sama. */
function Bar({ label, value, max, look }: { label: string; value: number | null; max: number; look: string }) {
  return (
    <div className="mt-3 grid grid-cols-[1fr_auto] items-baseline gap-x-4 text-sm">
      <dt>{label}</dt>
      <dd className="font-mono font-medium whitespace-nowrap">
        {value === null ? "Belum dilaporkan" : formatUsd(value)}
      </dd>
      <dd aria-hidden className="col-span-2 mt-1.5 h-3">
        {value !== null && (
          <span
            className={`block h-full min-w-0.5 rounded-r-[4px] ${look}`}
            style={{ width: `${(value / max) * 100}%` }}
          />
        )}
      </dd>
    </div>
  );
}
