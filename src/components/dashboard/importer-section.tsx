import type { Product } from "@/lib/app";
import { formatHs, formatNumber, monthLong } from "@/lib/format";
import type { View } from "@/lib/view";
import { chatMode } from "@/server/ai/model";
import { getImporters } from "@/server/importers";
import { REGULAR_MONTHS } from "@/server/importers/summarize";
import { ImporterTable } from "./importer-table";
import { SourceLine } from "./source-line";

export async function ImporterSection({ product, view }: { product: Product; view: View }) {
  const { window, importers, hiddenPersons, fetchedAt } = await getImporters(product.hs6);
  const regular = importers.filter((importer) => importer.regular).length;

  if (importers.length === 0) {
    return (
      <section>
        <h1 className="text-2xl leading-tight font-extrabold text-midnight sm:text-[2rem]">
          Belum ada catatan impor {product.inSentence} di Inggris dalam setahun terakhir.
        </h1>
        <p className="mt-3 max-w-prose">Coba produk lain, atau tanyakan apakah barangnya tercatat di kode HS lain.</p>
        <SourceLine source="hmrc_uk" fetchedAt={fetchedAt} />
      </section>
    );
  }

  return (
    <section>
      <h1 className="max-w-[25em] text-2xl leading-[1.25] font-extrabold text-midnight sm:text-[2rem]">
        {formatNumber(importers.length)} perusahaan di Inggris mengimpor {product.inSentence},{" "}
        {regular > 0 ? (
          <span className="stabilo">{formatNumber(regular)} di antaranya rutin</span>
        ) : (
          "tetapi belum ada yang rutin"
        )}
        .
      </h1>
      <p className="mt-3 max-w-[70ch] text-[0.9375rem] text-soft">
        Dihitung dari {monthLong(window[0])} sampai {monthLong(window[window.length - 1])}. Rutin berarti tercatat di{" "}
        {REGULAR_MONTHS} bulan atau lebih. Catatan bea cukai ini membuktikan perusahaan itu mengimpor kode{" "}
        {formatHs(product.hs6)} pada bulan tersebut, tetapi tidak menyebut negara asal atau jumlahnya.
      </p>

      <ImporterTable
        window={window}
        importers={importers}
        regular={regular}
        onlyRegular={view.onlyRegular}
        search={view.search}
        canAsk={chatMode() !== "rules"}
      />

      {hiddenPersons > 0 && (
        <p className="mt-4 max-w-prose text-sm text-soft">
          {hiddenPersons} importir lain tercatat atas nama perorangan, jadi tidak ditampilkan.
        </p>
      )}
      <SourceLine source="hmrc_uk" fetchedAt={fetchedAt} />
    </section>
  );
}
