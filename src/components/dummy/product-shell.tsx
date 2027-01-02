"use client";

import Link from "next/link";
import { Shell } from "./shell";
import { useDummy } from "./store";

export function ProductShell({ children }: { children: React.ReactNode }) {
  const { saved } = useDummy();
  return (
    <Shell
      menu={[
        { href: "/cari", label: "Cari prospek", short: "Cari" },
        { href: "/daftar", label: "Daftar", short: "Daftar", count: { value: saved.length, unit: "prospek" } },
        { href: "/pesan", label: "Pesan", short: "Pesan" },
        { href: "/laporan", label: "Laporan", short: "Laporan" },
      ]}
      note={
        <p>
          <strong className="font-bold">Data contoh.</strong> Perusahaan, orang, dan angkanya fiktif.{" "}
          <Link href="/dashboard">Lihat data asli HMRC</Link>
        </p>
      }
    >
      {children}
    </Shell>
  );
}
