import type { Metadata } from "next";
import Link from "next/link";
import { MissingArt } from "@/components/error/art";
import { ErrorPage, mainLinkClass } from "@/components/error/error-page";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

// Untuk setiap alamat yang tidak ada.
export default function NotFound() {
  return (
    <ErrorPage
      art={<MissingArt />}
      title="Halaman ini tidak ada"
      actions={
        <>
          <Link href="/" className={mainLinkClass}>
            Ke halaman depan
          </Link>
          <Link href="/cari">Cari prospek</Link>
        </>
      }
    >
      <p>Alamatnya mungkin salah ketik, atau halamannya sudah dipindahkan.</p>
    </ErrorPage>
  );
}
