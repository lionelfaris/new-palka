"use client";

import { Shell } from "../shell";
import { useRemovals } from "./removals";
import { useReview } from "./review";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { runs } = useReview();
  const removals = useRemovals();
  const count = (value: number) => ({ value, unit: "menunggu" });
  return (
    <Shell
      admin
      menu={[
        { href: "/admin", label: "Ringkasan", short: "Ringkasan" },
        {
          href: "/admin/kurasi",
          label: "Kurasi",
          short: "Kurasi",
          count: count(runs.filter(({ run }) => run.status === "review").length),
        },
        { href: "/admin/pengguna", label: "Pengguna", short: "Pengguna" },
        { href: "/admin/biaya", label: "Biaya", short: "Biaya" },
        {
          href: "/admin/hapus",
          label: "Permintaan hapus",
          short: "Hapus",
          count: count(removals.filter(({ decision }) => decision === null).length),
        },
      ]}
      note={
        <p>
          <strong className="font-bold">Data contoh.</strong> Email, perusahaan, dan biayanya fiktif. Halaman ini belum
          dijaga server.
        </p>
      }
    >
      {children}
    </Shell>
  );
}
