import type { Metadata } from "next";
import { RemovalsScreen } from "@/components/dummy/admin/removals-screen";

export const metadata: Metadata = { title: "Permintaan hapus" };
// Isinya baru dirender setelah AdminGate memeriksa aksesnya, jadi tidak ada yang bisa diuji sebelum itu.
export const instant = false;

export default function RemovalsPage() {
  return <RemovalsScreen />;
}
