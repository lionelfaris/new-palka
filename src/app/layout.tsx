import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME } from "@/lib/app";
import "./globals.css";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
});
// Hanya untuk angka tabel dan label data.
const plex = localFont({
  src: "./fonts/ibm-plex-mono.woff2",
  variable: "--font-plex",
  weight: "500",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Calon pembeli luar negeri untuk eksportir Indonesia, dengan bukti yang bisa dicek.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
