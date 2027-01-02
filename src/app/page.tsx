import type { Metadata } from "next";
import Link from "next/link";
import { BigK, Logo } from "@/components/brand/logo";
import { QuestionForm } from "@/components/landing/question-form";
import { SampleResult } from "@/components/landing/sample-result";
import { APP_NAME } from "@/lib/app";
import { SOURCES } from "@/server/sources/registry";

export const metadata: Metadata = { title: { absolute: `${APP_NAME} | Temukan buyer yang tepat` } };

const STEPS = [
  { title: "Tulis produk Anda", text: "Dengan bahasa biasa. Kairou mencarikan kode HS yang dipakai bea cukai." },
  {
    title: "Lihat siapa yang mengimpor",
    text: "Perusahaan di Inggris, lokasinya, dan bulan apa saja mereka tercatat dalam setahun terakhir.",
  },
  {
    title: "Periksa buktinya",
    text: "Setiap nama punya tautan ke catatan HMRC, jadi Anda bisa mengeceknya sendiri.",
  },
];

// Ubah daftar ini setiap kali kemampuan produknya berubah.
const SCOPE = [
  ["Importir di Inggris, semua kode HS", "Sudah bisa"],
  ["Nilai impor Inggris, Belanda, dan Arab Saudi", "Sudah bisa"],
  ["Daftar importir di negara lain", "Belum"],
  ["Nama, email, dan telepon perorangan", "Tidak ditampilkan"],
  ["Mengirim pesan ke buyer", "Tidak dilakukan"],
];

const h2 = "text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.05] font-extrabold text-midnight";
const section = "mx-auto max-w-[80rem] scroll-mt-4 px-5 pt-[clamp(4rem,8vw,7.5rem)]";
const split = "grid gap-x-20 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]";

export default function HomePage() {
  return (
    <div className="relative p-2 lg:p-4">
      <a
        href="#isi"
        className="sr-only rounded-full bg-midnight px-5 py-2.5 font-bold text-kertas focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20"
      >
        Langsung ke isi
      </a>

      <header className="absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-4 px-4 py-4 sm:px-9 sm:py-5 lg:inset-x-4 lg:top-4">
        <Logo className="w-29 text-midnight sm:w-34" />
        <nav aria-label="Utama" className="flex items-center gap-9 text-[0.9375rem] font-semibold">
          <a href="#contoh" className="no-underline hover:underline max-lg:hidden">
            Contoh hasil
          </a>
          <a href="#cara" className="no-underline hover:underline max-lg:hidden">
            Cara kerja
          </a>
          <a href="#sumber" className="no-underline hover:underline max-lg:hidden">
            Sumber data
          </a>
          <Link
            href="/dashboard"
            className="rounded-full bg-midnight px-5 py-2.5 font-bold text-kertas no-underline transition-colors hover:bg-midnight-soft"
          >
            Coba Kairou
          </Link>
        </nav>
      </header>

      <main id="isi" tabIndex={-1} className="outline-none">
        <div className="relative overflow-hidden rounded-panel bg-white">
          <div className="relative px-4 pt-28 sm:px-9 lg:flex lg:min-h-[45rem] lg:items-center lg:pb-16">
            <div className="relative z-10 lg:w-[54%]">
              <h1 className="text-[clamp(2.875rem,1.4rem+5vw,6rem)] leading-none font-extrabold text-midnight">
                Temukan buyer yang&nbsp;tepat
                <span className="sr-only">.</span>
                <span aria-hidden className="ml-[0.05em] inline-block size-[0.19em] rounded-full bg-coral" />
              </h1>
              <p className="mt-6 max-w-[33rem] text-lg leading-normal font-medium">
                Tulis produk ekspor Anda. Kairou menunjukkan perusahaan di Inggris yang tercatat mengimpor barang sejenis,
                lengkap dengan bulan dan bukti bea cukainya.
              </p>
              <QuestionForm />
            </div>
            <BigK
              dot
              className="text-midnight max-lg:-mb-28 max-lg:mt-10 max-lg:ml-auto max-lg:w-4/5 max-lg:max-w-sm lg:absolute lg:top-24 lg:right-9 lg:w-[min(38%,35rem)]"
            />
          </div>
        </div>

        <section id="contoh" className={section}>
          <h2 className={h2}>Nama, bulan, dan buktinya</h2>
          <p className="mt-4 max-w-[38rem] text-lg">
            Setiap baris adalah satu perusahaan, setiap titik adalah satu bulan mereka tercatat mengimpor. Yang tercatat
            hampir tiap bulan bisa Anda hubungi lebih dulu.
          </p>
          <SampleResult />
        </section>

        <section id="cara" className={`${section} ${split}`}>
          <h2 className={h2}>Tiga langkah, tanpa menebak</h2>
          <ol className="border-b-[1.5px] border-midnight">
            {STEPS.map(({ title, text }, i) => (
              <li key={title} className="grid grid-cols-[3rem_1fr] border-t-[1.5px] border-midnight py-6">
                <span aria-hidden className="font-mono text-xl font-medium text-midnight">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[1.375rem] leading-snug font-bold text-midnight">{title}</h3>
                  <p className="mt-1 max-w-[34rem]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[80rem] pt-[clamp(4rem,8vw,7.5rem)] sm:px-5">
          <div className={`rounded-panel bg-white p-6 sm:p-10 lg:p-18 ${split}`}>
            <h2 className={h2}>Yang sudah bisa, dan yang belum</h2>
            <dl className="divide-y divide-pasir">
              {SCOPE.map(([label, status]) => (
                <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-6 py-4 first:pt-1">
                  <dt className="font-semibold text-midnight">{label}</dt>
                  <dd className="font-mono text-[0.9375rem] font-medium">{status}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer
        id="sumber"
        className="on-midnight relative mt-[clamp(4rem,8vw,7.5rem)] scroll-mt-4 overflow-hidden rounded-panel bg-midnight p-6 text-kertas sm:p-10 lg:p-14"
      >
        <BigK className="absolute top-12 -right-8 h-[40rem] text-midnight-soft max-lg:top-24 max-lg:-right-24" />
        <div className="relative">
          <h2 className={h2.replace("text-midnight", "text-kertas")}>Mulai dari satu produk</h2>
          <Link
            href="/dashboard"
            className="mt-7 inline-block rounded-full bg-kertas px-6 py-3 font-bold text-midnight no-underline transition-colors hover:bg-pasir"
          >
            Coba Kairou
          </Link>
          <div className="mt-24 flex flex-wrap items-end gap-x-16 gap-y-8 text-sm">
            <Logo className="w-34" />
            <p className="max-w-[36rem]">
              Data importir dan kode HS dari <a href={SOURCES.hmrc_uk.homepage}>{SOURCES.hmrc_uk.name}</a>.{" "}
              <a href={SOURCES.hmrc_uk.licenceUrl} lang="en">
                {SOURCES.hmrc_uk.attribution}
              </a>{" "}
              Nilai pasar dari <a href={SOURCES.comtrade.homepage}>{SOURCES.comtrade.name}</a>.{" "}
              <a href={SOURCES.comtrade.licenceUrl} lang="en">
                {SOURCES.comtrade.attribution}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
