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
      <h1 className="text-2xl leading-tight font-bold sm:text-3xl">
        Nilai pasar {product.inSentence}, {year}
      </h1>
      <div className="mt-5 grid gap-x-10 @compact:grid-cols-3">
        {rows.map((row) => (
          <Market key={row.country} row={row} latestYear={year} scaleMax={scaleMax} />
        ))}
      </div>
      {withoutList.length > 0 && (
        <p className="max-w-prose border-t border-rule pt-3 text-sm">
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
    <article className="border-t border-rule pt-3 pb-6">
      <h2 className="font-bold">
        {name}
        {row.year < latestYear && `, angka ${row.year}`}
      </h2>
      <dl className="mt-1">
        <Bar label="Impor dari semua negara" value={row.importsTotalUsd} max={scaleMax} color="bg-sea-pale" />
        <Bar label="Impor dari Indonesia" value={row.importsFromIdUsd} max={scaleMax} color="bg-sea" />
        <Bar label="Ekspor Indonesia ke sana" value={row.exportsFromIdUsd} max={scaleMax} color="bg-ochre" />
      </dl>
      {row.warnings.includes("mirror_gap") && (
        <p className="mt-2 text-sm">
          Dua angka terakhir seharusnya mirip, tetapi bedanya {formatRatio(mirrorRatio(row) ?? 0)} kali. Bisa karena
          barang transit atau kodenya berbeda.
        </p>
      )}
    </article>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number | null; max: number; color: string }) {
  return (
    <div className="mt-2 grid grid-cols-[1fr_auto] items-baseline gap-x-4 text-sm">
      <dt>{label}</dt>
      <dd className="font-medium whitespace-nowrap tabular-nums">
        {value === null ? "Belum dilaporkan" : formatUsd(value)}
      </dd>
      <dd aria-hidden className="col-span-2 mt-1 h-2">
        {value !== null && (
          <span
            className={`block h-full min-w-0.5 rounded-r-[2px] ${color}`}
            style={{ width: `${(value / max) * 100}%` }}
          />
        )}
      </dd>
    </div>
  );
}
