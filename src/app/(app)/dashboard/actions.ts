"use server";

import { updateTag } from "next/cache";
import { Hs6Schema } from "@/lib/contract";

/** Membuang simpanan data satu produk, supaya halaman mengambil ulang dari API. */
// TODO B2: setelah ada login, panggil requireUser() di sini.
export async function refreshTradeData(form: FormData) {
  const hs6 = Hs6Schema.safeParse(form.get("hs6"));
  if (hs6.success) updateTag(`trade-${hs6.data}`);
}
