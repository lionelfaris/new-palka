import type { Metadata } from "next";
import Link from "next/link";
import { BigK, Logo } from "@/components/brand/logo";
import { QuestionForm } from "@/components/landing/question-form";
import { SentenceFinder } from "@/components/landing/sentence-finder";
import { Tour } from "@/components/landing/tour";
import { APP_NAME } from "@/lib/app";

// Halaman depan versi dummy, mengikuti pedoman merek hal. 27. Sebagian fiturnya belum ada, jadi jangan di-deploy
// sebelum isinya disesuaikan dengan yang sudah bisa.
export const metadata: Metadata = { title: { absolute: `${APP_NAME} | Temukan buyer yang tepat` } };

const INCLUDED = [
  "Cari prospek di Inggris, Belanda, dan Arab Saudi",
  "Bukti dan indikasi risiko untuk setiap perusahaan",
  "Daftar dan status follow-up, bisa diunduh",
  "Draf pesan untuk setiap buyer",
  "Laporan dari yang cocok sampai meeting",
];

const h2 = "text-[clamp(2rem,1.2rem+2.6vw,3.5rem)] leading-[1.05] font-extrabold";
const gap = "mt-[clamp(4rem,8vw,7.5rem)]";
const wide = "mx-auto max-w-[80rem]";

export default function HomePage() {
  return (
    <div className="p-2 lg:p-4">
      <a
        href="#isi"
        className="sr-only rounded-full bg-midnight px-5 py-2.5 font-bold text-kertas focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20"
      >
        Langsung ke isi
      </a>

      <aside aria-label="Pemberitahuan" className="px-4 pt-1 pb-3 text-sm sm:px-9 lg:pt-0">
        <strong className="font-bold">Tampilan contoh.</strong> Semua perusahaan, orang, dan angka di halaman ini fiktif.
      </aside>

      <div className="relative">
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-4 py-4 sm:px-9 sm:py-5">
          <Logo className="w-29 text-midnight sm:w-34" />
          <nav aria-label="Utama" className="flex items-center gap-5 text-[0.9375rem] font-semibold lg:gap-9">
            <a href="#produk" className="no-underline hover:underline max-md:hidden">
              Produk
            </a>
            <a href="#harga" className="no-underline hover:underline max-md:hidden">
              Harga
            </a>
            <Link href="/masuk" className="no-underline hover:underline max-[22.5rem]:hidden">
              Masuk
            </Link>
            <Link
              href="/cari"
              className="rounded-full bg-midnight px-4 py-2.5 font-bold text-kertas no-underline transition-colors hover:bg-midnight-soft sm:px-5"
            >
              Coba Kairou
            </Link>
          </nav>
        </header>

        <main id="isi" tabIndex={-1} className="outline-none">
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

          <section id="produk" className={`${wide} ${gap} scroll-mt-4 sm:px-5`}>
            <h2 className={`${h2} max-w-[22em] leading-[1.18]! text-midnight max-sm:px-3`}>
              Cari 100 perusahaan itu gampang. Yang susah: tahu mana yang perlu{" "}
              <span className="stabilo">dihubungi duluan</span>
            </h2>
            <div className="mt-10">
              <Tour />
            </div>
          </section>

          <section className={`on-midnight ${gap} rounded-panel bg-midnight px-4 py-12 text-kertas sm:px-9 lg:py-20`}>
            <div className={`${wide} lg:px-5`}>
              <h2 className={h2}>Ganti katanya, hasilnya ikut berubah</h2>
              <SentenceFinder />
            </div>
          </section>

          <section
            id="harga"
            className={`${wide} ${gap} grid scroll-mt-4 items-end gap-x-20 gap-y-8 px-3 sm:px-5 lg:grid-cols-2`}
          >
            <div>
              <h2 className="text-2xl font-extrabold text-midnight">Harga</h2>
              <p className="mt-4 text-[clamp(3rem,1.8rem+5vw,6rem)] leading-none font-extrabold tracking-[-0.04em] text-midnight">
                Rp&nbsp;[angka]
              </p>
              <p className="mt-5 text-lg">Per [bulan atau daftar]. Harganya belum diputuskan.</p>
            </div>
            <ul className="divide-y divide-midnight/20 border-y-[1.5px] border-midnight text-lg font-semibold text-midnight">
              {INCLUDED.map((text) => (
                <li key={text} className="py-4">
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>

      <footer
        className={`on-midnight relative ${gap} overflow-hidden rounded-panel bg-midnight p-6 text-kertas sm:p-10 lg:p-14`}
      >
        <BigK className="absolute top-12 -right-8 h-[40rem] text-midnight-soft max-lg:top-24 max-lg:-right-24" />
        <div className="relative">
          <h2 className={h2}>Mulai dari satu produk</h2>
          <Link
            href="/cari"
            className="mt-7 inline-block rounded-full bg-kertas px-6 py-3 font-bold text-midnight no-underline transition-colors hover:bg-pasir"
          >
            Coba Kairou
          </Link>
          <div className="mt-24 flex flex-wrap items-end gap-x-16 gap-y-8 text-sm">
            <Logo className="w-34" />
            <nav aria-label="Kaki halaman" className="flex gap-6 font-semibold">
              <a href="#produk">Produk</a>
              <a href="#harga">Harga</a>
              <Link href="/masuk">Masuk</Link>
            </nav>
            <p className="max-w-[34rem]">
              Ingin melihat data asli? Layar pertama Kairou sudah menampilkan importir Inggris dari catatan resmi HMRC.{" "}
              <Link href="/dashboard">Lihat data asli</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
