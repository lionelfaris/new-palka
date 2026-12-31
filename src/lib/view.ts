import { Hs6Schema } from "./contract";
import { PRODUCTS, type Product } from "./app";
import { formatHs } from "./format";

/** Apa yang sedang tampil di panel hasil. Disimpan di URL, jadi AI dan user mengubah hal yang sama. */
export type View = {
  hs6: string;
  /** Nama produk dari AI, untuk kode di luar daftar pilot. Kosong kalau tidak ada. */
  productName: string;
  tab: "importers" | "markets";
  onlyRegular: boolean;
  /** Potongan nama perusahaan, kota, atau kode pos. */
  search: string;
};

type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Membersihkan teks bebas yang ikut tampil di halaman. */
const cleanText = (text: string) => text.replace(/[^\p{L}\p{N} ,.&()'-]/gu, "").trim().slice(0, 60);

export function parseView(params: Params): View | null {
  const hs6 = Hs6Schema.safeParse(first(params.hs));
  if (!hs6.success) return null;
  return {
    hs6: hs6.data,
    productName: cleanText(first(params.nama)),
    tab: first(params.lihat) === "pasar" ? "markets" : "importers",
    onlyRegular: first(params.rutin) === "1",
    search: first(params.cari).slice(0, 60),
  };
}

export function viewHref(view: Partial<View> & Pick<View, "hs6">): string {
  const params = new URLSearchParams({ hs: view.hs6 });
  const name = cleanText(view.productName ?? "");
  if (name && !findProduct(view.hs6)) params.set("nama", name);
  if (view.tab === "markets") params.set("lihat", "pasar");
  if (view.onlyRegular) params.set("rutin", "1");
  if (view.search?.trim()) params.set("cari", view.search.trim());
  return `/dashboard?${params}`;
}

const findProduct = (hs6: string) => PRODUCTS.find((product) => product.hs6 === hs6);

/** Nama produk untuk ditampilkan. Kode di luar daftar pilot memakai nama dari AI, atau kodenya. */
export function productOf({ hs6, productName }: Pick<View, "hs6" | "productName">): Product {
  const known = findProduct(hs6);
  if (known) return known;
  const name = productName || `kode ${formatHs(hs6)}`;
  return { hs6, name: name[0].toUpperCase() + name.slice(1), inSentence: name[0].toLowerCase() + name.slice(1) };
}
