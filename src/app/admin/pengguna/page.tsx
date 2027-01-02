import type { Metadata } from "next";
import { UsersScreen } from "@/components/dummy/admin/users-screen";

export const metadata: Metadata = { title: "Pengguna" };
// Isinya baru dirender setelah AdminGate memeriksa aksesnya, jadi tidak ada yang bisa diuji sebelum itu.
export const instant = false;

export default function UsersPage() {
  return <UsersScreen />;
}
