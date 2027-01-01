import Link from "next/link";
import { BigK, Logo } from "@/components/brand/logo";
import { gapClass, h2Class } from "@/components/landing/classes";
import { NavLink } from "@/components/landing/nav-link";

// Kepala dan kaki halaman untuk halaman publik: halaman depan dan harga.
export default function PublicLayout({ children }: LayoutProps<"/">) {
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
          <Link href="/" aria-label="Kairou, ke halaman depan">
            <Logo className="w-29 text-midnight sm:w-34" />
          </Link>
          <nav aria-label="Utama" className="flex items-center gap-5 text-[0.9375rem] font-semibold lg:gap-9">
            <NavLink href="/#produk" className="max-md:hidden">
              Produk
            </NavLink>
            <NavLink href="/harga" className="max-sm:hidden">
              Harga
            </NavLink>
            <NavLink href="/masuk" className="max-[22.5rem]:hidden">
              Masuk
            </NavLink>
            <Link
              href="/cari"
              className="rounded-full bg-midnight px-4 py-2.5 font-bold text-kertas no-underline transition-colors hover:bg-midnight-soft sm:px-5"
            >
              Coba Kairou
            </Link>
          </nav>
        </header>

        <main id="isi" tabIndex={-1} className="outline-none">
          {children}
        </main>
      </div>

      <footer
        className={`on-midnight relative ${gapClass} overflow-hidden rounded-panel bg-midnight p-6 text-kertas sm:p-10 lg:p-14`}
      >
        <BigK className="absolute top-12 -right-8 h-[40rem] text-midnight-soft max-lg:top-24 max-lg:-right-24" />
        <div className="relative">
          <h2 className={h2Class}>Mulai dari satu produk</h2>
          <Link
            href="/cari"
            className="mt-7 inline-block rounded-full bg-kertas px-6 py-3 font-bold text-midnight no-underline transition-colors hover:bg-pasir"
          >
            Coba Kairou
          </Link>
          <div className="mt-24 flex flex-wrap items-end gap-x-16 gap-y-8 text-sm">
            <Logo className="w-34" />
            <nav aria-label="Kaki halaman" className="flex gap-6 font-semibold">
              <Link href="/#produk">Produk</Link>
              <Link href="/harga">Harga</Link>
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
