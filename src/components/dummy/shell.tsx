"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { useDummy } from "./store";

const MENU = [
  { href: "/cari", label: "Cari prospek", short: "Cari" },
  { href: "/daftar", label: "Daftar", short: "Daftar" },
  { href: "/pesan", label: "Pesan", short: "Pesan" },
  { href: "/laporan", label: "Laporan", short: "Laporan" },
];

/** Rangka layar produk dari pedoman merek hal. 28: menu Midnight di kiri, isi putih di kanan. */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { saved, notice } = useDummy();

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:p-3">
      <a
        href="#isi-layar"
        className="sr-only rounded-full bg-kertas px-5 py-2.5 font-bold text-midnight focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20"
      >
        Langsung ke isi
      </a>
      <div className="on-midnight bg-midnight text-kertas lg:rounded-l-card">
        <div className="flex flex-col lg:sticky lg:top-3 lg:h-[calc(100dvh-1.5rem)] lg:px-3 lg:pt-5 lg:pb-5">
          <header className="px-4 pt-4 pb-3 lg:px-3 lg:pt-0 lg:pb-8">
            <Link href="/" aria-label="Kairou, ke halaman depan" className="inline-block">
              <Logo className="w-29" />
            </Link>
          </header>
          <nav aria-label="Menu" className="px-4 pb-4 lg:px-0 lg:pb-0">
            <ul className="flex rounded-full bg-midnight-soft p-1 lg:flex-col lg:gap-1 lg:rounded-none lg:bg-transparent lg:p-0">
              {MENU.map(({ href, label, short }) => (
                <li key={href} className="flex-1">
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className="flex items-center justify-center rounded-full px-2 py-2 text-[0.9375rem] font-semibold no-underline aria-[current=page]:bg-kertas aria-[current=page]:text-midnight lg:justify-between lg:rounded-xl lg:px-3 lg:py-2.5 lg:transition-colors lg:hover:bg-midnight-soft/60 lg:aria-[current=page]:bg-midnight-soft lg:aria-[current=page]:text-kertas"
                  >
                    <span className="lg:hidden">{short}</span>
                    <span className="max-lg:hidden">{label}</span>
                    {href === "/daftar" && (
                      <span className="font-mono text-sm font-medium max-lg:hidden">
                        {saved.length}
                        <span className="sr-only"> prospek</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <aside aria-label="Tentang data ini" className="mt-auto px-3 max-lg:hidden">
            <SampleNote />
          </aside>
        </div>
      </div>

      <main
        id="isi-layar"
        tabIndex={-1}
        className="@container flex flex-1 flex-col bg-white outline-none lg:rounded-r-card"
      >
        <div className="mx-auto w-full max-w-[76rem] flex-1 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">{children}</div>
        <SampleNote className="border-t border-pasir px-4 py-5 sm:px-8 lg:hidden" />
      </main>
      <p role="status" className="sr-only">
        {notice}
      </p>
    </div>
  );
}

function SampleNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm ${className}`}>
      <strong className="font-bold">Data contoh.</strong> Perusahaan, orang, dan angkanya fiktif.{" "}
      <Link href="/dashboard">Lihat data asli HMRC</Link>
    </p>
  );
}
