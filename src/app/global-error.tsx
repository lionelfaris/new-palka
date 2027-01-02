"use client";

import { BrokenArt } from "@/components/error/art";
import { ErrorPage } from "@/components/error/error-page";
import { ErrorCode, RetryButton } from "@/components/error/retry";
import { APP_NAME } from "@/lib/app";
import { fontClass } from "./fonts";
import "./globals.css";

// Jaring terakhir: dipakai kalau layout utamanya sendiri yang gagal, jadi halaman ini membawa <html> dan gayanya.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id" className={fontClass}>
      <body>
        <title>{`Gagal dimuat | ${APP_NAME}`}</title>
        <ErrorPage
          art={<BrokenArt />}
          title={`${APP_NAME} gagal dimuat`}
          actions={
            <RetryButton onRetry={retry}>
              {/* Tautan biasa, supaya seluruh aplikasinya dimuat dari awal */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/">Muat dari halaman depan</a>
            </RetryButton>
          }
        >
          <p>Kesalahannya ada di {APP_NAME}, bukan di Anda. Coba lagi sekarang, biasanya hanya sebentar.</p>
          <ErrorCode error={error} />
        </ErrorPage>
      </body>
    </html>
  );
}
