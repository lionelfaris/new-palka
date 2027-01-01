import type { Metadata } from "next";
import { wideClass } from "@/components/landing/classes";
import { PlanList, PlanTable } from "@/components/landing/pricing";

export const metadata: Metadata = { title: "Harga" };

// Harga contoh, supaya bentuk halamannya bisa dinilai. Angkanya di components/landing/plans.ts, dan belum diputuskan.
export default function PricingPage() {
  return (
    <>
      <div className="px-3 pt-28 pb-10 sm:px-9 lg:pt-32 lg:pb-14">
        <div className={`${wideClass} lg:px-5`}>
          <h1 className="max-w-[13em] text-[clamp(2.5rem,1.3rem+4.2vw,5rem)] leading-none font-extrabold text-midnight">
            Mulai gratis, bayar kalau butuh lebih banyak
          </h1>
          <p className="mt-7 w-fit rounded-card bg-coral-soft px-4 py-2.5">
            <strong className="font-bold">Harga contoh.</strong> Angka dan isi paketnya belum diputuskan.
          </p>
        </div>
      </div>

      <div className="rounded-panel bg-white px-4 pt-7 pb-8 sm:px-9 lg:pt-12 lg:pb-14">
        <div className={`${wideClass} @container lg:px-5`}>
          <div className="mb-6 @table:mb-10 @table:grid @table:grid-cols-[22%_minmax(0,1fr)]">
            <p className="max-w-[14rem] @max-table:max-w-none">
              <strong className="block font-bold text-midnight">Satu titik, satu pencarian</strong>
              Satu pencarian berarti satu produk di satu negara.
            </p>
            <PlanList heading="h2" />
          </div>
          <PlanTable />
        </div>
      </div>
    </>
  );
}
