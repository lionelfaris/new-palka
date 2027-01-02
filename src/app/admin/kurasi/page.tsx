import type { Metadata } from "next";
import { ReviewScreen } from "@/components/dummy/admin/review-screen";

export const metadata: Metadata = { title: "Kurasi" };
// Isinya baru dirender setelah AdminGate memeriksa aksesnya, jadi tidak ada yang bisa diuji sebelum itu.
export const instant = false;

export default function ReviewPage() {
  return <ReviewScreen />;
}
