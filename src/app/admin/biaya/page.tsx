import type { Metadata } from "next";
import { CostsScreen } from "@/components/dummy/admin/costs-screen";

export const metadata: Metadata = { title: "Biaya" };
// Isinya baru dirender setelah AdminGate memeriksa aksesnya, jadi tidak ada yang bisa diuji sebelum itu.
export const instant = false;

export default function CostsPage() {
  return <CostsScreen />;
}
