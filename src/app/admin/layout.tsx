import type { Metadata } from "next";
import { AdminGate } from "@/components/dummy/admin/admin-gate";
import { APP_NAME } from "@/lib/app";

export const metadata: Metadata = { title: { default: "Admin", template: `%s | Admin ${APP_NAME}` } };

// Dashboard admin contoh. Datanya fiktif dan hanya ada di browser, lihat components/dummy/admin/.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
