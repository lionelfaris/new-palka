"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ROLE_NAME } from "./admin/labels";
import { signOut, useSession } from "./session";
import { useDummy } from "./store";

export type MenuItem = {
  href: string;
  label: string;
  /** Untuk HP, semua menunya harus muat sebaris. */
  short: string;
  count?: { value: number; unit: string };
};

/** Rangka layar produk dari pedoman merek hal. 28: menu Midnight di kiri, isi putih di kanan. */
export function Shell(props: {
  menu: readonly MenuItem[];
  /** Rangka yang sama dipakai untuk admin, dengan tanda di sebelah logonya. */
  admin?: boolean;
  /** Tentang data di layar ini. */
  note: React.ReactNode;
  children: React.ReactNode;
}) {
  const { menu, admin = false, note } = props;
  const pathname = usePathname();
  const { notice } = useDummy();

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:p-3">
      <a
        href="#isi-layar"
        className="sr-only rounded-full bg-kertas px-5 py-2.5 font-bold text-midnight focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20"
      >
        Langsung ke isi
      </a>
      <div className="on-midnight bg-midnight text-kertas lg:rounded-l-card">
        <div className="flex flex-col lg:sticky lg:top-3 lg:h-[calc(100dvh-1.5rem)] lg:overflow-y-auto lg:px-3 lg:pt-5 lg:pb-5">
          <header className="flex items-center gap-3 px-4 pt-4 pb-3 lg:px-3 lg:pt-0 lg:pb-8">
            <Link href="/" aria-label="Kairou, ke halaman depan" className="shrink-0">
              <Logo className="w-29" />
            </Link>
            {admin && <span className="rounded-full bg-midnight-soft px-2.5 py-0.5 text-sm font-semibold">Admin</span>}
            <div className="ml-auto min-w-0 lg:hidden">
              <Account admin={admin} />
            </div>
          </header>
          <nav aria-label="Menu" className="px-4 pb-4 lg:px-0 lg:pb-0">
            <ul className="flex flex-wrap rounded-[1.375rem] bg-midnight-soft p-1 lg:flex-col lg:gap-1 lg:rounded-none lg:bg-transparent lg:p-0">
              {menu.map(({ href, label, short, count }) => (
                <li key={href} className="flex-auto">
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className={`flex items-center justify-center rounded-full py-2 font-semibold no-underline aria-[current=page]:bg-kertas aria-[current=page]:text-midnight lg:justify-between lg:rounded-xl lg:px-3 lg:py-2.5 lg:text-[0.9375rem] lg:transition-colors lg:hover:bg-midnight-soft/60 lg:aria-[current=page]:bg-midnight-soft lg:aria-[current=page]:text-kertas ${menu.length > 4 ? "px-1.5 text-[0.8125rem] sm:text-[0.9375rem]" : "px-2 text-[0.9375rem]"}`}
                  >
                    <span className="lg:hidden">{short}</span>
                    <span className="max-lg:hidden">{label}</span>
                    {count && count.value > 0 && (
                      <span className="font-mono text-sm font-medium max-lg:hidden">
                        {count.value}
                        <span className="sr-only"> {count.unit}</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto space-y-5 px-3 pt-8 max-lg:hidden">
            <Account admin={admin} />
            <Note className="border-t border-midnight-soft pt-5">{note}</Note>
          </div>
        </div>
      </div>

      <main
        id="isi-layar"
        tabIndex={-1}
        className="@container flex min-w-0 flex-1 flex-col bg-white outline-none lg:rounded-r-card"
      >
        <div className="mx-auto w-full max-w-[76rem] flex-1 px-4 py-7 sm:px-8 lg:px-10 lg:py-9">{props.children}</div>
        <Note className="border-t border-pasir px-4 py-5 sm:px-8 lg:hidden">{note}</Note>
      </main>
      <p role="status" className="sr-only">
        {notice}
      </p>
    </div>
  );
}

const Note = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <aside aria-label="Tentang data ini" className={`text-sm ${className}`}>
    {children}
  </aside>
);

/** Siapa yang sedang masuk. Di HP cukup satu baris di sebelah logo. */
function Account({ admin }: { admin: boolean }) {
  const router = useRouter();
  const session = useSession();
  if (session === undefined) return null;
  if (!session) {
    return (
      <section aria-label="Akun">
        <Link href="/masuk" className="font-semibold">
          Masuk
        </Link>
      </section>
    );
  }
  return (
    <section aria-label="Akun" className="flex min-w-0 items-center gap-x-4 gap-y-2 text-[0.9375rem] lg:flex-wrap">
      {/* Di HP, tanda Admin di sebelah logo sudah cukup. Emailnya tidak muat. */}
      <p className={`relative min-w-0 truncate lg:w-full ${admin ? "max-sm:sr-only" : ""}`}>
        <span className="font-semibold">{session.email}</span>
        <span className="text-soft max-lg:sr-only lg:block lg:text-sm"> {ROLE_NAME[session.role]}</span>
      </p>
      {session.role === "admin" && (
        <Link href={admin ? "/cari" : "/admin"} className="text-sm font-semibold max-lg:hidden">
          {admin ? "Layar eksportir" : "Dashboard admin"}
        </Link>
      )}
      <button
        type="button"
        onClick={() => {
          signOut();
          // Di layar admin, penjaganya sendiri yang membawa ke halaman masuk.
          if (!admin) router.push("/masuk");
        }}
        className="shrink-0 text-sm font-semibold underline decoration-edge decoration-[1.5px] underline-offset-3 hover:decoration-current"
      >
        Keluar
      </button>
    </section>
  );
}
