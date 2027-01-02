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
    <div className="px-4 pt-4 pb-10 sm:px-8 sm:pt-5">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="order-last flex min-w-0 items-center gap-2 @max-compact:w-full">
          <ProductSelect products={products} view={view} />
          <RefreshButton hs6={view.hs6} />
        </div>
        <nav aria-label="Jenis hasil" className="flex rounded-full bg-kertas p-1 @max-compact:w-full">
          <TabLink view={view} tab="importers">
            Importir Inggris
          </TabLink>
          <TabLink view={view} tab="markets">
            Nilai pasar
          </TabLink>
        </nav>
      </div>

      {isSampleMode() && (
        <p className="mt-5 rounded-card bg-coral-soft px-4 py-3">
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
      className="flex-1 rounded-full px-4.5 py-1.5 text-center text-[0.9375rem] font-semibold whitespace-nowrap text-soft no-underline hover:text-midnight aria-[current=page]:bg-midnight aria-[current=page]:text-kertas"
    >
      {children}
    </Link>
  );
}
