"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Trail } from "@/components/brand/trail";
import { ClosedArt } from "@/components/error/art";
import { ErrorPage, mainLinkClass } from "@/components/error/error-page";
import { askToSignIn, changeAccount, useSession } from "../session";
import { AdminShell } from "./admin-shell";
import { ROLE_NAME } from "./labels";

/**
 * Layar admin hanya dibuka untuk admin. Pemeriksaan ini baru di browser, jadi hanya contoh alurnya. Yang melindungi
 * datanya nanti server, di setiap permintaan (SPEC.md bagian 18.1).
 */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (session !== null) return;
    askToSignIn(pathname);
    router.replace("/masuk");
  }, [session, pathname, router]);

  if (session?.role === "admin") return <AdminShell>{children}</AdminShell>;
  if (session) {
    return (
      <ErrorPage
        art={<ClosedArt />}
        title="Halaman ini khusus admin"
        actions={
          <>
            <Link href="/cari" className={mainLinkClass}>
              Buka Cari prospek
            </Link>
            <button
              type="button"
              onClick={() => changeAccount(pathname)}
              className="underline decoration-edge decoration-[1.5px] underline-offset-3 hover:decoration-current"
            >
              Ganti akun
            </button>
          </>
        }
      >
        <p>
          Anda masuk sebagai <strong className="font-bold break-words">{session.email}</strong>, akun{" "}
          {ROLE_NAME[session.role].toLowerCase()}. Kalau Anda memang perlu membukanya, minta admin mengubah peran akun
          ini.
        </p>
      </ErrorPage>
    );
  }
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-5 p-6 text-center">
      <Trail />
      <h1 className="text-xl font-extrabold text-midnight">
        {session === null ? "Membuka halaman masuk" : "Memeriksa akses"}
      </h1>
      <Link href="/masuk" className={session === null ? "" : "invisible"}>
        Buka halaman masuk
      </Link>
    </main>
  );
}
