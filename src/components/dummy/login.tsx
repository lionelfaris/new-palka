"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { BigK, Logo } from "@/components/brand/logo";
import { Trail } from "@/components/brand/trail";
import { buttonClass } from "@/components/dashboard/button";
import { mainButtonClass } from "./classes";
import { changeAccount, HOME, signIn, useDoor, useSession, type Refusal } from "./session";

// Tampilan masuk. Versi jadinya memakai Google saja, dan hanya untuk email yang diundang (SPEC.md bagian 18.1 dan 19).
// Halaman Google tidak ditiru: di tempatnya ada daftar akun contoh.

const ACCOUNTS = [
  { email: "ekspor@contoh-briket.example", about: "Eksportir. Membuka Cari prospek." },
  { email: "admin@kairou.example", about: "Admin. Membuka dashboard admin." },
  { email: "penjualan@contoh-rotan.example", about: "Belum diundang. Untuk melihat penolakannya." },
];

type Step =
  | { name: "start" }
  | { name: "pick" }
  /** Tanpa email berarti Google-nya yang dibuat tidak menjawab. */
  | { name: "checking"; email: string | null }
  | { name: "refused"; email: string; why: Refusal }
  | { name: "unreachable" };

const START: Step = { name: "start" };

const DOOR_TEXT = {
  needed: "Masuk dulu untuk membuka halaman itu.",
  ended: "Sesi Anda berakhir. Masuk lagi untuk melanjutkan.",
  out: "Anda sudah keluar.",
};

const focusHeading = (node: HTMLHeadingElement | null) => node?.focus();
const h1 = "text-[clamp(2rem,1.6rem+1.4vw,2.5rem)] leading-[1.05] font-extrabold text-midnight outline-none";
const wideButton = `${mainButtonClass} mt-8 w-full py-3.5`;

export function LoginScreen() {
  const router = useRouter();
  const session = useSession();
  const { why } = useDoor();
  const [step, setStep] = useState(START);

  // Halaman yang ditinggalkan tetap hidup, jadi langkahnya dikembalikan ke awal.
  useLayoutEffect(() => () => setStep(START), []);

  useEffect(() => {
    if (step.name !== "checking") return;
    const timer = setTimeout(() => {
      if (!step.email) return setStep({ name: "unreachable" });
      const result = signIn(step.email);
      if ("refused" in result) setStep({ name: "refused", email: step.email, why: result.refused });
      else router.replace(result.to);
    }, 900);
    return () => clearTimeout(timer);
  }, [step, router]);

  const pick = () => setStep({ name: "pick" });

  return (
    <div className="grid min-h-dvh gap-3 p-2 max-lg:grid-rows-[15rem_1fr] lg:grid-cols-2 lg:p-3">
      <header className="on-midnight relative overflow-hidden rounded-card bg-midnight p-5 text-kertas sm:p-9">
        {/* Tempat titiknya kosong sampai berhasil masuk */}
        <BigK
          dot={!!session}
          className="absolute top-[22%] -right-[8%] h-[95%] text-midnight-soft max-lg:top-6 max-lg:-right-28 max-lg:h-80"
        />
        <div className="relative flex h-full flex-col justify-between gap-8">
          <Link href="/" aria-label="Kairou, ke halaman depan" className="w-fit">
            <Logo className="w-34" />
          </Link>
          <p className="max-w-[12em] text-[clamp(1.75rem,1rem+2.6vw,3.25rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            Buyer yang tepat, lengkap dengan alasannya
          </p>
        </div>
      </header>

      <main className="grid rounded-card bg-white p-6 max-lg:pt-10 sm:p-12 lg:items-center">
        <div className="mx-auto w-full max-w-[26rem]">
          {step.name === "start" &&
            (session ? (
              <>
                <h1 className={h1}>Anda sudah masuk</h1>
                <p className="mt-4">
                  Sebagai <strong className="font-bold break-words">{session.email}</strong>.
                </p>
                <Link
                  href={HOME[session.role]}
                  className={`${wideButton} block text-center no-underline`}
                >
                  {session.role === "admin" ? "Buka dashboard admin" : "Buka Cari prospek"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    changeAccount(null);
                    pick();
                  }}
                  className={`${buttonClass} mt-3 w-full py-3`}
                >
                  Ganti akun
                </button>
              </>
            ) : (
              <>
                {why && (
                  <p role="status" className="mb-6 rounded-card bg-kertas px-4 py-3 font-semibold text-midnight">
                    {DOOR_TEXT[why]}
                  </p>
                )}
                <h1 className={h1}>Masuk ke Kairou</h1>
                <p className="mt-4">Kairou masih beta. Yang bisa masuk baru email yang diundang.</p>
                <button type="button" onClick={pick} className={wideButton}>
                  Masuk dengan Google
                </button>
                <p className="mt-5 text-sm text-soft">
                  Ini tampilan contoh. Tidak ada akun Google yang dibuka, dan tidak ada yang dikirim.
                </p>
              </>
            ))}

          {step.name === "pick" && (
            <>
              <h1 ref={focusHeading} tabIndex={-1} className={h1}>
                Pilih akun contoh
              </h1>
              <p className="mt-4">Di versi jadi, bagian ini dikerjakan Google. Ketiga akunnya fiktif.</p>
              <ul className="mt-7 border-t border-pasir">
                {ACCOUNTS.map(({ email, about }) => (
                  <li key={email} className="border-b border-pasir">
                    <button
                      type="button"
                      onClick={() => setStep({ name: "checking", email })}
                      className="-mx-3 block w-[calc(100%+1.5rem)] rounded-card px-3 py-4 text-left transition-colors hover:bg-kertas"
                    >
                      <span className="block font-bold break-words text-midnight">{email}</span>
                      <span className="mt-0.5 block text-[0.9375rem]">{about}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-3 text-[0.9375rem]">
                <TextButton onClick={() => setStep({ name: "checking", email: null })}>
                  Coba kalau Google tidak menjawab
                </TextButton>
                <TextButton onClick={() => setStep(START)}>Kembali</TextButton>
              </div>
            </>
          )}

          {step.name === "checking" && (
            <div className="text-midnight">
              <Trail />
              <h1 ref={focusHeading} tabIndex={-1} className={`${h1} mt-6`}>
                {session ? "Undangan ditemukan" : step.email ? "Memeriksa undangan" : "Menghubungi Google"}
              </h1>
              {step.email && <p className="mt-4 break-words text-ink">{step.email}</p>}
            </div>
          )}

          {step.name === "refused" && (
            <>
              <h1 ref={focusHeading} tabIndex={-1} className={h1}>
                {step.why === "uninvited" ? "Email ini belum diundang" : "Akses email ini sudah dicabut"}
              </h1>
              <p className="mt-4">
                <strong className="font-bold break-words">{step.email}</strong>{" "}
                {step.why === "uninvited"
                  ? "belum ada di daftar undangan. Minta admin Kairou menambahkannya, lalu masuk lagi."
                  : "tidak bisa dipakai lagi. Kalau ini keliru, minta admin Kairou memulihkannya."}
              </p>
              <button type="button" onClick={pick} className={wideButton}>
                Pakai akun lain
              </button>
              {step.why === "uninvited" && (
                <p className="mt-5 text-sm text-soft">
                  Untuk mencobanya: masuk sebagai admin, undang email ini di layar Pengguna, lalu kembali ke sini.
                </p>
              )}
            </>
          )}

          {step.name === "unreachable" && (
            <>
              <h1 ref={focusHeading} tabIndex={-1} className={h1}>
                Google tidak menjawab
              </h1>
              <p className="mt-4">
                Akun Anda tidak bermasalah. Periksa koneksi internet, tunggu sebentar, lalu coba lagi.
              </p>
              <button type="button" onClick={pick} className={wideButton}>
                Coba lagi
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

const TextButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className="font-semibold underline decoration-edge decoration-[1.5px] underline-offset-3 hover:decoration-current"
  >
    {children}
  </button>
);
