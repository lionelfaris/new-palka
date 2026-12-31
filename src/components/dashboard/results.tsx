import Link from "next/link";
import { Suspense } from "react";
import { PRODUCTS } from "@/lib/app";
import { productOf, viewHref, type View } from "@/lib/view";
import { isSampleMode } from "@/server/sources/samples";
import { ImporterSection } from "./importer-section";
import { Loading } from "./loading";
import { MarketSection } from "./market-section";
import { ProductSelect } from "./product-select";
import { RefreshButton } from "./refresh-button";
import { SourceBoundary } from "./source-boundary";

/** Panel hasil. Isinya ditentukan URL, jadi bisa diubah AI, user, atau tautan yang dibagikan. */
export function Results({ view }: { view: View }) {
  const product = productOf(view);
  const products = PRODUCTS.includes(product) ? PRODUCTS : [product, ...PRODUCTS];

  return (
    <div className="px-4 pt-5 pb-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-rule">
        <div className="order-last flex items-center gap-3 pb-3 @max-table:order-first @max-table:w-full @max-table:pb-0">
          <ProductSelect products={products} view={view} />
          <RefreshButton hs6={view.hs6} />
        </div>
        <nav aria-label="Jenis hasil" className="flex gap-7">
          <TabLink view={view} tab="importers">
            Importir Inggris
          </TabLink>
          <TabLink view={view} tab="markets">
            Nilai pasar
          </TabLink>
        </nav>
      </div>

      {isSampleMode() && (
        <p className="mt-6 border-l-4 border-caution pl-3">
          Data contoh dari folder data/samples, bukan hasil mengambil langsung dari API.
        </p>
      )}
      {/* key: ganti produk atau tab berarti isi baru, jadi tampilkan keadaan memuat, bukan isi sebelumnya */}
      <div key={`${view.hs6}-${view.tab}`} className="mt-7 group-has-[[data-pending]]:opacity-60">
        {view.tab === "importers" ? (
          <SourceBoundary title="Daftar importir belum bisa diambil dari HMRC">
            <Suspense fallback={<Loading>Mengambil daftar importir dari HMRC…</Loading>}>
              <ImporterSection product={product} view={view} />
            </Suspense>
          </SourceBoundary>
        ) : (
          <SourceBoundary title="Nilai pasar belum bisa diambil dari UN Comtrade">
            <Suspense fallback={<Loading>Mengambil nilai pasar dari UN Comtrade, sekitar 5 detik…</Loading>}>
              <MarketSection product={product} />
            </Suspense>
          </SourceBoundary>
        )}
      </div>
    </div>
  );
}

function TabLink({ view, tab, children }: { view: View; tab: View["tab"]; children: React.ReactNode }) {
  return (
    <Link
      href={viewHref({ ...view, tab })}
      scroll={false}
      aria-current={view.tab === tab ? "page" : undefined}
      className="-mb-px border-b-4 border-transparent pb-2 font-medium text-ink-soft no-underline hover:border-rule aria-[current=page]:border-ink aria-[current=page]:text-ink"
    >
      {children}
    </Link>
  );
}
