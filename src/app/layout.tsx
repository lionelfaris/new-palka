import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_NAME } from "@/lib/app";
import "./globals.css";

// Atkinson Hyperlegible Next: 0 dan O, 1 dan l mudah dibedakan, penting untuk kode HS dan kode pos.
const atkinson = localFont({
  src: "./fonts/atkinson-hyperlegible-next.woff2",
  variable: "--font-atkinson",
  weight: "200 800",
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Calon pembeli luar negeri untuk eksportir Indonesia, dengan bukti yang bisa dicek.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={atkinson.variable}>
      <body>{children}</body>
    </html>
  );
}
