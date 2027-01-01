import type { Metadata } from "next";
import Link from "next/link";
import { BigK } from "@/components/brand/logo";
import { gapClass, h2Class, wideClass } from "@/components/landing/classes";
import { PlanList } from "@/components/landing/pricing";
import { QuestionForm } from "@/components/landing/question-form";
import { SentenceFinder } from "@/components/landing/sentence-finder";
import { Tour } from "@/components/landing/tour";
import { APP_NAME } from "@/lib/app";

// Halaman depan versi dummy, mengikuti pedoman merek hal. 27. Sebagian fiturnya belum ada, jadi jangan di-deploy
// sebelum isinya disesuaikan dengan yang sudah bisa.
export const metadata: Metadata = { title: { absolute: `${APP_NAME} | Temukan buyer yang tepat` } };

export default function HomePage() {
  return (
    <>
      <div className="relative overflow-hidden rounded-panel bg-white px-4 pt-28 sm:px-9 lg:flex lg:min-h-[44rem] lg:items-center lg:pb-16">
        <div className="relative z-10 lg:w-[54%]">
          <h1 className="text-[clamp(2.875rem,1.4rem+5vw,6rem)] leading-none font-extrabold text-midnight">
            Temukan buyer yang&nbsp;tepat
            <span className="sr-only">.</span>
            <span aria-hidden className="ml-[0.05em] inline-block size-[0.19em] rounded-full bg-coral" />
          </h1>
          <p className="mt-6 max-w-[33rem] text-lg leading-normal font-medium">
            Susun daftar perusahaan, temukan orangnya, dan mulai obrolan dari satu tempat.
          </p>
          <QuestionForm />
        </div>
        <BigK
          dot
          className="text-midnight max-lg:-mb-28 max-lg:mt-10 max-lg:ml-auto max-lg:w-4/5 max-lg:max-w-sm lg:absolute lg:top-24 lg:right-9 lg:w-[min(38%,35rem)]"
        />
      </div>

      <section id="produk" className={`${wideClass} ${gapClass} scroll-mt-4 sm:px-5`}>
        <h2 className={`${h2Class} max-w-[22em] leading-[1.18]! text-midnight max-sm:px-3`}>
          Cari 100 perusahaan itu gampang. Yang susah: tahu mana yang perlu{" "}
          <span className="stabilo">dihubungi duluan</span>
        </h2>
        <div className="mt-10">
          <Tour />
        </div>
      </section>

      <section
        className={`on-midnight ${gapClass} overflow-hidden rounded-panel bg-midnight px-4 py-12 text-kertas sm:px-9 lg:py-16`}
      >
        <div className={`${wideClass} lg:px-5`}>
          <SentenceFinder />
        </div>
      </section>

      <section className={gapClass}>
        <div className={`${wideClass} px-3 sm:px-5`}>
          <h2 className={`${h2Class} max-w-[16em] text-midnight`}>Harganya mengikuti jumlah pencarian</h2>
          <p className="mt-4 text-lg text-pretty">
            Satu titik di bawah ini berarti satu pencarian, yaitu satu produk di satu negara.
          </p>
        </div>
        <div className="mt-10 rounded-panel bg-white px-4 py-2 sm:px-9 lg:py-12">
          <div className={`${wideClass} @container lg:px-5`}>
            <PlanList heading="h3" />
          </div>
        </div>
        <p className={`${wideClass} mt-5 flex flex-wrap justify-between gap-x-8 gap-y-2 px-3 sm:px-5`}>
          <Link href="/harga" className="font-bold text-midnight">
            Bandingkan isi setiap paket
          </Link>
          <span>Harga contoh. Angka dan isi paketnya belum diputuskan.</span>
        </p>
      </section>
    </>
  );
}
