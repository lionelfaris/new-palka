import type { Metadata } from "next";
import { LoginScreen } from "@/components/dummy/login";

export const metadata: Metadata = { title: "Masuk" };

// Tampilan dummy: akunnya fiktif dan pemeriksaannya di browser. Login yang asli ada di tugas B2 (SPEC.md bagian 24.3).
export default function LoginPage() {
  return <LoginScreen />;
}
