import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Uji error" };

// Halaman ini sengaja gagal, supaya halaman error bisa dilihat. Nanti dipakai juga untuk memastikan error
// sampai ke Sentry (SPEC.md bagian 24.3, tugas B7).
export default function ErrorTestPage() {
  return (
    <Suspense>
      <Fail />
    </Suspense>
  );
}

async function Fail(): Promise<React.ReactNode> {
  // Menunggu permintaan, supaya gagalnya saat dibuka dan bukan saat build.
  await connection();
  throw new Error("Uji halaman error. Kesalahan ini disengaja.");
}
