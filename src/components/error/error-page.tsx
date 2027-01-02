import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { mainButtonClass } from "@/components/dummy/classes";

/** Satu halaman penuh untuk keadaan gagal: apa yang terjadi, sebabnya, lalu jalan keluarnya. */
export function ErrorPage(props: {
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
  art: React.ReactNode;
}) {
  return (
    <div className="p-2 lg:p-4">
      <div className="flex min-h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-panel bg-white lg:min-h-[calc(100dvh-2rem)]">
        <header className="px-5 pt-5 sm:px-10 sm:pt-8">
          <Link href="/" aria-label="Kairou, ke halaman depan" className="inline-block">
            <Logo className="w-29 text-midnight sm:w-34" />
          </Link>
        </header>
        {/* Di HP gambarnya di atas judul, di layar lebar menjadi alas halamannya */}
        <div className="flex flex-1 flex-col">
          <main className="px-5 pt-9 pb-12 sm:px-10 sm:pt-[clamp(2rem,8vh,5rem)]">
            <h1 className="max-w-[13em] text-[clamp(2.5rem,1.4rem+3.6vw,4.75rem)] leading-none font-extrabold text-midnight">
              {props.title}
            </h1>
            <div className="mt-5 max-w-[34rem] space-y-3 text-lg">{props.children}</div>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 font-semibold">{props.actions}</div>
          </main>
          <div className="px-5 max-sm:order-first max-sm:pt-10 sm:mt-auto sm:-mb-[4vw] sm:px-10">{props.art}</div>
        </div>
      </div>
    </div>
  );
}

/** Tombol utama yang berupa tautan. */
export const mainLinkClass = `${mainButtonClass} inline-block no-underline`;
