import { expect, test } from "vitest";
import { parseView, productOf, viewHref } from "./view";

test("alamat hasil bisa dibaca kembali menjadi tampilan yang sama", () => {
  const view = { hs6: "460212", productName: "keranjang rotan", tab: "importers", onlyRegular: true, search: "London" } as const;
  const href = viewHref(view);
  expect(href).toBe("/dashboard?hs=460212&nama=keranjang+rotan&rutin=1&cari=London");
  expect(parseView(Object.fromEntries(new URL(href, "http://x").searchParams))).toEqual(view);
});

test("produk pilot memakai namanya sendiri, bukan nama dari alamat", () => {
  expect(viewHref({ hs6: "440220", productName: "apa saja", tab: "markets" })).toBe("/dashboard?hs=440220&lihat=pasar");
  expect(productOf({ hs6: "440220", productName: "apa saja" }).name).toBe("Arang tempurung");
});

test("kode yang salah ditolak, dan nama produk dibersihkan", () => {
  expect(parseView({})).toBeNull();
  expect(parseView({ hs: "4402" })).toBeNull();
  expect(parseView({ hs: "44022a" })).toBeNull();
  expect(parseView({ hs: ["460212", "440220"], nama: "<b>rotan</b> http://jahat" })).toMatchObject({
    hs6: "460212",
    productName: "brotanb httpjahat",
  });
});

test("kode tanpa nama tetap punya judul yang bisa dibaca", () => {
  expect(productOf({ hs6: "460212", productName: "" })).toMatchObject({ name: "Kode 4602.12", inSentence: "kode 4602.12" });
});
