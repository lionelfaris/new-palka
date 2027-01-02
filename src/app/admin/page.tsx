import type { Metadata } from "next";
import { OverviewScreen } from "@/components/dummy/admin/overview";

export const metadata: Metadata = { title: "Ringkasan" };
// Isinya baru dirender setelah AdminGate memeriksa aksesnya, jadi tidak ada yang bisa diuji sebelum itu.
export const instant = false;

export default function OverviewPage() {
  return <OverviewScreen />;
}
