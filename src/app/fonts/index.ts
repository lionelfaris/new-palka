import localFont from "next/font/local";

const jakarta = localFont({
  src: "./plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
});
// Hanya untuk angka tabel dan label data.
const plex = localFont({
  src: "./ibm-plex-mono.woff2",
  variable: "--font-plex",
  weight: "500",
  preload: false,
});

/** Dipasang di <html>. Dipakai layout utama dan global-error, yang mengganti layout itu saat gagal. */
export const fontClass = `${jakarta.variable} ${plex.variable}`;
