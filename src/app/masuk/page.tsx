import type { Metadata } from "next";
import Link from "next/link";
import { BigK, Logo } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Masuk" };

// Tampilan dummy: belum ada akun, jadi tombolnya langsung membuka layar contoh. Login yang asli memakai Google saja
// (SPEC.md bagian 19), dan hanya untuk email yang diundang.
export default function LoginPage() {
  return (
    <div className="grid min-h-dvh gap-3 p-2 lg:grid-cols-2 lg:p-3">
      <header className="on-midnight relative overflow-hidden rounded-card bg-midnight p-5 text-kertas max-lg:min-h-48 sm:p-9">
        <BigK className="absolute top-[22%] -right-[8%] h-[95%] text-midnight-soft max-lg:top-6 max-lg:-right-28 max-lg:h-80" />
        <div className="relative flex h-full flex-col justify-between gap-8">
          <Link href="/" aria-label="Kairou, ke halaman depan" className="w-fit">
            <Logo className="w-34" />
          </Link>
          <p className="max-w-[12em] text-[clamp(1.75rem,1rem+2.6vw,3.25rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            Buyer yang tepat, lengkap dengan alasannya
          </p>
        </div>
      </header>

      <main className="grid items-center rounded-card bg-white p-6 sm:p-12">
        <div className="mx-auto w-full max-w-[25rem]">
          <h1 className="text-[2.5rem] leading-none font-extrabold text-midnight">Masuk ke Kairou</h1>
          <p className="mt-4">Kairou masih beta. Yang bisa masuk baru email yang diundang.</p>
          <Link
            href="/cari"
            className="mt-8 block rounded-full bg-midnight px-6 py-3.5 text-center font-bold text-kertas no-underline transition-colors hover:bg-midnight-soft"
          >
            Masuk dengan Google
          </Link>
          <p className="mt-5 text-sm text-soft">
            Ini tampilan contoh. Tombolnya langsung membuka layar contoh, tanpa akun Google.
          </p>
        </div>
      </main>
    </div>
  );
}
