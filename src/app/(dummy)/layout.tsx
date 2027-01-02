import { ProductShell } from "@/components/dummy/product-shell";

// Layar contoh untuk fitur yang belum ada. Semua datanya fiktif, lihat components/dummy/data.ts.
export default function DummyLayout({ children }: { children: React.ReactNode }) {
  return <ProductShell>{children}</ProductShell>;
}
