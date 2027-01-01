"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  conditionsOf,
  COUNTRIES,
  COUNTS,
  DUMMY_PRODUCTS,
  findProspects,
  proofOf,
  type Search,
} from "@/components/dummy/data";
import { fitLabel } from "@/components/dummy/labels";
import { Risk } from "@/components/dummy/parts";
import { showResults } from "@/components/dummy/store";
import { formatNumber } from "@/lib/format";
import { CompanyDisc } from "./company-disc";

const PRODUCTS = DUMMY_PRODUCTS.map(({ hs6, short }) => ({ value: hs6, label: short }));
const PLACES = COUNTRIES.map(({ code, name }) => ({ value: code, label: name }));
/** Syarat pertama, "buktinya cukup", tidak ditawarkan di sini karena tidak menyaring apa pun. */
const filtersOf = (country: Search["country"]) =>
  conditionsOf(country)
    .map(({ label }, value) => ({ value, label }))
    .slice(1);

const big =
  "text-[1.375rem] leading-8 font-extrabold tracking-[-0.03em] @compact:text-2xl @compact:leading-8 @table:text-3xl @table:leading-9.5";

/** Pencarian sebagai kalimat. Kata yang diganti bertukar tempat, lalu cakram dan hasilnya ikut berubah. */
export function SentenceFinder() {
  const router = useRouter();
  const [search, setSearch] = useState<Search>({ hs6: "440220", country: "GB", condition: 1 });
  const { words, remember } = useSwap(search);
  const change = (patch: Partial<Search>) => {
    remember();
    setSearch({ ...search, ...patch });
  };

  const { checked, matched } = COUNTS[search.hs6][search.country];
  const count = matched[search.condition];
  const condition = conditionsOf(search.country)[search.condition].label;
  const best = findProspects(search)[0];
  const { quote, summary } = proofOf(best, search)!;

  return (
    <div className="@container">
      <div className="grid gap-x-10 gap-y-9 @compact:grid-cols-[minmax(0,1fr)_minmax(0,45%)] @table:grid-cols-[minmax(0,1fr)_38%] @table:items-center">
        <div className="@container @compact:col-span-2 @table:col-span-1">
          <h2 className="text-2xl font-extrabold">Ganti katanya, hasilnya ikut berubah</h2>
          {/* Hurufnya sebesar mungkin selama "yang menyebut asal Indonesia" masih muat dalam satu baris. Yang terbesar
              tidak lebih dari 2,5 kali yang terkecil, supaya teksnya tetap bisa diperbesar 200% di browser. */}
          <div
            ref={words}
            className="mt-7 grid gap-5 text-[clamp(1.1875rem,7.04cqi,2.9375rem)] leading-[1.15] tracking-[-0.03em] @compact:mt-9 @compact:gap-6"
          >
            <Words
              name="Produk"
              lead="Cari importir"
              options={PRODUCTS}
              value={search.hs6}
              onChange={(hs6) => change({ hs6 })}
            />
            <Words
              name="Negara"
              lead="di"
              options={PLACES}
              value={search.country}
              onChange={(country) => change({ country })}
            />
            <Words
              name="Syarat"
              lead="yang"
              options={filtersOf(search.country)}
              value={search.condition}
              onChange={(value) => change({ condition: value })}
              long
            />
          </div>
          <p role="status" className="sr-only">
            {count} dari {formatNumber(checked)} perusahaan {condition}. Paling cocok: {best.name}
          </p>
        </div>

        <CompanyDisc
          checked={checked}
          matched={count}
          best={best.companyId}
          className="@max-table:-my-4 @compact:order-2 @table:order-none @table:-my-8"
        />

        {/* Jalur titik dari pedoman merek hal. 17: dari semua yang diperiksa, membesar, sampai satu yang paling cocok */}
        <ol className="grid content-center gap-x-10 gap-y-5 @table:col-span-2 @table:grid-cols-[11rem_13rem_minmax(0,1fr)]">
          <Step color="bg-kertas/55" dots={[5, 5, 5, 6, 6, 7, 7, 8]}>
            <p key={checked} className="card-in">
              <span className={`${big} @table:block`}>{formatNumber(checked)}</span> perusahaan diperiksa
            </p>
          </Step>
          <Step color="bg-kertas" dots={[10, 11, 13, 15, 18, 22]}>
            <p key={count + condition} className="card-in [animation-delay:80ms]">
              <span className={`${big} @table:block`}>{count}</span> {condition}
            </p>
          </Step>
          <Step color="bg-coral" dots={[38]}>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <div key={best.companyId + condition} className="card-in max-w-[30rem] [animation-delay:160ms]">
                <p className={`${big} text-balance`}>{best.name}</p>
                {/* Di layar lebar selalu dua baris, supaya tinggi bagian ini tidak berubah-ubah */}
                <p className="text-pretty @table:min-h-[2lh]">
                  {best.city}.{" "}
                  {quote ? (
                    <>
                      Situsnya menulis <q lang="en">{quote}</q>
                    </>
                  ) : (
                    `${summary}.`
                  )}
                </p>
                <p className="mt-3 flex flex-wrap gap-x-7 gap-y-1">
                  <span>
                    <strong className="font-bold">{best.matchScore}</strong> {fitLabel(best.matchScore)}
                  </span>
                  <Risk prospect={best} />
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  showResults(search);
                  router.push("/cari");
                }}
                className="rounded-full bg-kertas px-6 py-3 font-bold text-midnight transition-colors hover:bg-pasir"
              >
                Buka hasil lengkapnya
              </button>
            </div>
          </Step>
        </ol>
      </div>
    </div>
  );
}

/** Satu bagian kalimat. Yang dipilih masuk ke kalimatnya, dan pilihan lainnya kecil di bawahnya. */
function Words<Value extends string | number>(props: {
  name: string;
  lead: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  /** Pilihannya panjang: di layar sempit masing-masing satu baris, supaya tingginya tidak berubah-ubah. */
  long?: boolean;
}) {
  const group = useId();
  return (
    <fieldset className="flex min-w-0 flex-wrap items-baseline gap-x-[0.27em]">
      <legend className="sr-only">{props.name}</legend>
      <span className="font-medium">{props.lead}</span>
      {props.options.map(({ value, label }) => (
        <label
          key={value}
          // Klik kedua dari klik ganda akan mengenai kata lain, yang baru saja bergeser ke bawah kursor.
          onClick={(event) => event.detail > 1 && event.preventDefault()}
          className={`relative origin-left cursor-pointer rounded-[0.15em] whitespace-nowrap select-none underline decoration-[1.5px] underline-offset-[0.28em] transition-[color,text-decoration-color] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-focus ${
            value === props.value
              ? "pointer-events-none z-1 order-1 bg-midnight font-extrabold decoration-transparent shadow-[-0.2em_0_0_var(--color-midnight)]"
              : `order-3 mr-5 text-[max(1.0625rem,0.4em)] leading-[2] font-semibold tracking-[-0.02em] text-kertas/70 decoration-edge hover:text-kertas hover:decoration-kertas ${props.long ? "@max-[28rem]:basis-full" : ""}`
          }`}
        >
          <input
            type="radio"
            name={group}
            checked={value === props.value}
            onChange={() => props.onChange(value)}
            className="sr-only"
          />
          {label}
        </label>
      ))}
      <span aria-hidden className="order-2 basis-full" />
    </fieldset>
  );
}

/** Satu langkah di jalur titik. Di layar lebar titiknya menyambung sampai ke langkah berikutnya. */
function Step({ color, dots, children }: { color: string; dots: number[]; children: React.ReactNode }) {
  return (
    <li className="flex gap-4 @table:flex-col @table:gap-3">
      <span
        aria-hidden
        className={`flex h-9.5 w-9.5 shrink-0 items-center justify-center @table:w-auto @table:justify-between ${dots.length > 1 ? "@table:-mr-10" : ""}`}
      >
        {dots.map((size, i) => (
          <span
            key={i}
            style={{ width: size, height: size }}
            className={`rounded-full ${color} ${i > 0 ? "@max-table:hidden" : ""}`}
          />
        ))}
        <span />
      </span>
      <div className="min-w-0 flex-1 @max-table:pt-[0.1875rem]">{children}</div>
    </li>
  );
}

/**
 * Kata yang dipilih naik ke kalimatnya, dari tempat dan ukuran lamanya. Latarnya sewarna panel, jadi kata lain yang
 * dilewatinya tertutup dan hurufnya tidak bercampur, tetapi klik ke kata itu tetap sampai. Yang digantikan cukup
 * memudar masuk di tempat barunya. Panggil `remember` tepat sebelum katanya diganti.
 */
function useSwap(search: Search) {
  const words = useRef<HTMLDivElement>(null);
  const before = useRef<Map<HTMLElement, ReturnType<typeof placeOf>>>(null);
  const moves = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    const places = before.current;
    before.current = null;
    for (const move of moves.current) move.cancel();
    moves.current = [];
    if (!places || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [word, old] of places) {
      const now = placeOf(word);
      if (old.x === now.x && old.y === now.y) continue;
      const from = `translate(${old.x - now.x}px, ${old.y - now.y}px) scale(${old.size / now.size})`;
      moves.current.push(
        old.size > now.size
          ? word.animate({ opacity: [0, 1] }, { duration: 300, delay: 150, easing: "ease-out", fill: "backwards" })
          : word.animate({ transform: [from, "none"] }, { duration: 450, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }),
      );
    }
  }, [search]);

  return {
    words,
    remember() {
      const labels = [...(words.current?.querySelectorAll("label") ?? [])];
      before.current = new Map(labels.map((word) => [word, placeOf(word)]));
    },
  };
}

/** Tempat dan ukuran yang terlihat sekarang, juga saat katanya masih bergeser. Titik putarnya di tengah kiri. */
function placeOf(word: HTMLElement) {
  const { left, top, height } = word.getBoundingClientRect();
  const scale = height / word.offsetHeight;
  return { x: left, y: top + height / 2, size: parseFloat(getComputedStyle(word).fontSize) * scale };
}
