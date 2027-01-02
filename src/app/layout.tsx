import type { Metadata } from "next";
import { APP_NAME } from "@/lib/app";
import { fontClass } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
  description: "Calon pembeli luar negeri untuk eksportir Indonesia, dengan bukti yang bisa dicek.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={fontClass}>
      <body>{children}</body>
    </html>
  );
}
