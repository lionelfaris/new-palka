"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Trail } from "@/components/brand/trail";
import { buttonClass } from "@/components/dashboard/button";
import { MAX_MESSAGE_LENGTH } from "@/lib/chat";
import { formatHs, formatNumber } from "@/lib/format";
import { leaveQuestion } from "@/lib/handoff";
import { pauseReason, useLimits } from "./admin/costs";
import { h1Class, mainButtonClass } from "./classes";
import {
  conditionsOf,
  COUNTRIES,
  countryName,
  COUNTS,
  DUMMY_PRODUCTS,
  findProspects,
  productOf,
  proofOf,
  type Country,
  type Hs6,
  type Search,
} from "./data";
import { Icon } from "./icons";
import { fitLabel, ROLE_LABEL } from "./labels";
import { Risk, StatusPill } from "./parts";
import { useProspectPanel } from "./prospect-panel";
import { SearchSentence } from "./sentence";
import { useSession } from "./session";
import {
  ask,
  backTo,
  changeSearch,
  failRun,
  finishRun,
  isUnknown,
  save,
  startRun,
  statusOf,
  useDummy,
} from "./store";

/** Setiap langkah mengganti isi layar, jadi fokusnya dipindah ke judul langkah yang baru. */
const focusHeading = (node: HTMLHeadingElement | null) => node?.focus();

export function SearchScreen() {
  const { phase, search } = useDummy();
  // Kuncinya ikut produk: layar ini tetap hidup saat ditinggalkan, jadi pilihan kode yang lama harus dibuang.
  if (phase === "choose") return <Choose key={search.hs6} />;
  if (phase === "run") return <Run />;
  if (phase === "failed") return <Failed />;
  if (phase === "done") return <Results />;
  // Supaya halaman error di dalam layar produk bisa dilihat. Yang menangkapnya app/(dummy)/error.tsx.
  if (phase === "crash") throw new Error("Contoh layar yang gagal dibuka. Kesalahan ini disengaja.");
  return <Ask />;
}

// ---------- 1. Tulis produk ----------
function Ask() {
  const router = useRouter();
  const state = useDummy();
  const { question } = state;
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(question);
  const [asked, setAsked] = useState(question);
  // Pertanyaan baru bisa datang dari halaman depan, saat layar ini masih menyimpan ketikan lama.
  if (asked !== question) {
    setAsked(question);
    setText(question);
  }
  const unknown = isUnknown(state);

  return (
    <div className="max-w-[44rem] pt-[6vh]">
      <h1 className={h1Class}>Tulis produk yang Anda ekspor</h1>
      <p className="mt-3 text-lg">Kami bantu cari kode dan pembelinya.</p>
      <form
        className="mt-8 flex gap-2 rounded-panel border-[1.5px] border-midnight bg-white p-2 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus max-sm:flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) ask(text.trim());
          else input.current?.focus();
        }}
      >
        <label htmlFor="produk-ekspor" className="sr-only">
          Produk ekspor Anda
        </label>
        <input
          ref={input}
          id="produk-ekspor"
          type="text"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          aria-describedby={unknown ? "produk-belum-ada" : undefined}
          placeholder="Misalnya: briket arang tempurung"
          className="min-w-0 flex-1 rounded-card bg-transparent px-4 py-2.5 text-[1.0625rem] text-ellipsis placeholder:text-soft focus-visible:outline-none"
        />
        <button type="submit" className={mainButtonClass}>
          Lanjut
        </button>
      </form>

      {unknown && (
        <div id="produk-belum-ada" role="alert" className="mt-5 rounded-card bg-kertas p-5">
          <p className="font-bold text-midnight">“{question}” belum ada di data contoh</p>
          <p className="mt-1">Contohnya baru memuat tiga produk di bawah. Untuk produk lain, coba layar data asli.</p>
          <button
            type="button"
            className={`${buttonClass} mt-4`}
            onClick={() => {
              leaveQuestion(question);
              router.push("/dashboard");
            }}
          >
            Cari di data asli HMRC
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-soft">Coba:</span>
        {DUMMY_PRODUCTS.map(({ hs6, name }) => (
          <button
            key={hs6}
            type="button"
            onClick={() => ask(name)}
            className="rounded-full bg-kertas px-3.5 py-2 font-semibold transition-colors hover:bg-pasir"
          >
            {name[0].toUpperCase() + name.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- 2. Kode HS dan negara ----------
const choice =
  "relative flex cursor-pointer gap-3 rounded-card border-[1.5px] border-pasir p-4 transition-colors hover:border-edge has-checked:border-midnight has-checked:bg-kertas has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";
const radio = "mt-1 size-4 shrink-0 accent-midnight focus-visible:outline-none";

function Choose() {
  const { search } = useDummy();
  const product = productOf(search.hs6);
  const [code, setCode] = useState<string>(product.hs6);
  const [country, setCountry] = useState<Country>(search.country);
  const available = code === product.hs6;
  const paused = pauseReason(useLimits(), useSession());

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (available && !paused) startRun(code as Hs6, country);
      }}
    >
      <h1 ref={focusHeading} tabIndex={-1} className={h1Class}>
        Cari pembeli {product.name}
      </h1>
      <button type="button" onClick={() => backTo("ask")} className="mt-3 font-semibold text-midnight underline">
        Ganti produk
      </button>

      <fieldset className="mt-9">
        <legend className="text-xl font-extrabold text-midnight">Kode HS mana yang paling pas?</legend>
        <div className="mt-4 grid gap-3 @compact:grid-cols-2">
          {product.codes.map(({ hs6, name, reason }, i) => (
            <label key={hs6} className={choice}>
              <input type="radio" name="kode" checked={code === hs6} onChange={() => setCode(hs6)} className={radio} />
              <span>
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-lg font-medium text-midnight">{formatHs(hs6)}</span>
                  {i === 0 && <span className="text-sm font-bold">Disarankan</span>}
                </span>
                <span className="mt-0.5 block font-bold text-midnight">{name}</span>
                <span className="mt-1 block text-[0.9375rem]">{reason}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm text-soft">
          Kode ini untuk mencari pembeli. Untuk dokumen ekspor, pastikan ke Bea Cukai atau PPJK.
        </p>
      </fieldset>

      <fieldset className="mt-9">
        <legend className="text-xl font-extrabold text-midnight">Ke negara mana?</legend>
        <div className="mt-4 grid gap-3 @compact:grid-cols-3">
          {COUNTRIES.map(({ code: value, name, source }) => (
            <label key={value} className={choice}>
              <input
                type="radio"
                name="negara"
                checked={country === value}
                onChange={() => setCountry(value)}
                className={radio}
              />
              <span>
                <span className="block font-bold text-midnight">{name}</span>
                <span className="mt-1 block text-[0.9375rem]">{source}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-9 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={!available || paused !== null} className={mainButtonClass}>
          Cari prospek
        </button>
        {paused ? (
          <p className="font-semibold">{paused}</p>
        ) : (
          !available && <p>Data contoh belum memuat kode {formatHs(code)}. Pilih kode yang disarankan.</p>
        )}
      </div>
    </form>
  );
}

// ---------- 3. Riset berjalan ----------
/** Riset contoh yang gagal selalu berhenti di langkah kedua. */
const FAILS_AT = 1;

function Run() {
  const { search, willFail } = useDummy();
  const { hs6, country } = search;
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (willFail && stage === FAILS_AT) failRun();
      else if (stage < 2) setStage(stage + 1);
      else finishRun();
    }, 950);
    return () => clearTimeout(timer);
  }, [stage, willFail]);

  return (
    <div className="max-w-[40rem] pt-[6vh]">
      <h1 ref={focusHeading} tabIndex={-1} className={h1Class}>
        Mencari pembeli {productOf(hs6).name} di {countryName(country)}
      </h1>
      <Stages search={search} stage={stage} />
      <p className="mt-8 text-soft">Di versi jadi, riset biasanya selesai kurang dari 8 menit, dan halamannya boleh ditutup.</p>
      <button type="button" onClick={() => backTo("choose")} className={`${buttonClass} mt-6`}>
        Batal
      </button>
    </div>
  );
}

/** Langkah riset, dengan tanda di langkah yang sedang berjalan atau yang membuatnya berhenti. */
function Stages({ search, stage, failed = false }: { search: Search; stage: number; failed?: boolean }) {
  const { checked, matched } = COUNTS[search.hs6][search.country];
  const stages = [
    search.country === "GB" ? "Membaca catatan impor resmi" : "Membaca situs perusahaan dan daftar pameran",
    `Memeriksa ${formatNumber(checked)} perusahaan`,
    `Menulis alasan untuk ${matched[0]} yang cocok`,
  ];
  const now = failed ? "gagal" : "sedang berjalan";
  return (
    <ol className="mt-8 space-y-4 text-lg">
      {stages.map((text, i) => (
        <li key={text} className={`flex items-center gap-4 ${i > stage ? "text-soft" : "font-semibold text-midnight"}`}>
          <span className="grid w-16 justify-items-start">
            {i < stage && <Icon name="check" className="size-6" />}
            {i === stage && (failed ? <Icon name="close" className="size-6 text-danger" /> : <Trail />)}
          </span>
          {text}
          <span className="sr-only">{i < stage ? "selesai" : i === stage ? now : "menunggu"}</span>
        </li>
      ))}
    </ol>
  );
}

function Failed() {
  const { search } = useDummy();
  return (
    <div className="max-w-[40rem] pt-[6vh]">
      <h1 ref={focusHeading} tabIndex={-1} className={h1Class}>
        Riset {productOf(search.hs6).short} berhenti di tengah jalan
      </h1>
      <Stages search={search} stage={FAILS_AT} failed />
      <div className="mt-8 space-y-3 text-lg">
        <p>
          Layanan pencarian yang dipakai Kairou tidak menjawab. Belum ada prospek yang tampil, karena buktinya belum
          sempat diperiksa.
        </p>
        <p>Produk dan negara pilihan Anda masih tersimpan.</p>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => startRun(search.hs6, search.country)} className={mainButtonClass}>
          Coba lagi
        </button>
        <button type="button" onClick={() => backTo("choose")} className={`${buttonClass} py-2.5`}>
          Ganti kode atau negara
        </button>
      </div>
    </div>
  );
}

// ---------- 4. Hasil ----------
const columns = "@table:grid-cols-[minmax(0,1.2fr)_8.75rem_12.5rem_minmax(0,1.35fr)_6.5rem]";

function Results() {
  const { search, saved } = useDummy();
  const { panel, open } = useProspectPanel();
  const { hs6, country, condition } = search;
  const prospects = findProspects(search);
  const { checked, matched } = COUNTS[hs6][country];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 ref={focusHeading} tabIndex={-1} className={h1Class}>
          Prospek {productOf(hs6).short}
        </h1>
        <button type="button" onClick={() => backTo("ask")} className={buttonClass}>
          Cari produk lain
        </button>
      </div>

      <SearchSentence
        search={search}
        onChange={changeSearch}
        className="mt-5 text-xl leading-[1.9] font-medium text-midnight sm:text-2xl"
      />
      <p role="status" className="mt-2">
        {formatNumber(checked)} perusahaan diperiksa, {matched[condition]}{" "}
        {condition === 0 ? "cocok" : conditionsOf(country)[condition].label}. Data contoh memuat {prospects.length} di
        antaranya.
      </p>

      <div className="mt-7">
        <div
          aria-hidden
          className={`-mx-3 hidden gap-x-5 border-b-[1.5px] border-midnight px-3 pb-2 text-sm font-semibold text-soft @table:grid ${columns}`}
        >
          <span>Perusahaan</span>
          <span>Kecocokan</span>
          <span>Risiko</span>
          <span>Alasan</span>
          <span />
        </div>
        <ul>
          {prospects.map((prospect) => {
            const status = statusOf(saved, prospect.companyId);
            return (
              <li
                key={prospect.companyId}
                className={`relative -mx-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 border-b border-pasir px-3 py-5 transition-colors hover:bg-kertas @table:py-4 ${columns}`}
              >
                <div>
                  <h2 className="text-lg leading-snug font-bold tracking-normal text-midnight">
                    {/* Tombolnya menutupi seluruh baris, jadi baris mana pun yang diklik membuka buktinya */}
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => open(prospect.companyId)}
                      className="text-left after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-focus"
                    >
                      {prospect.name}
                    </button>
                  </h2>
                  <p className="text-[0.9375rem]">
                    {prospect.city}. {ROLE_LABEL[prospect.role]}.
                  </p>
                </div>
                <p className="flex items-baseline gap-2 @max-table:col-span-2">
                  <span className="sr-only">Kecocokan</span>
                  <span className="font-mono text-xl font-medium text-midnight">{prospect.matchScore}</span>
                  <span className="text-[0.9375rem] font-semibold">{fitLabel(prospect.matchScore)}</span>
                </p>
                <p className="text-[0.9375rem] @max-table:col-span-2">
                  <span className="sr-only">Risiko: </span>
                  <Risk prospect={prospect} />
                </p>
                <p className="text-[0.9375rem] @max-table:col-span-2">{proofOf(prospect, search)!.summary}.</p>
                <div className="justify-self-end @max-table:col-start-2 @max-table:row-start-1 @max-table:self-start">
                  {status === null ? (
                    <button
                      type="button"
                      onClick={() => save(prospect.companyId, prospect.name)}
                      className={`${buttonClass} relative z-1`}
                    >
                      Simpan<span className="sr-only"> {prospect.name}</span>
                    </button>
                  ) : (
                    <>
                      <span className="sr-only">Sudah di Daftar: </span>
                      <StatusPill status={status} />
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {country !== "GB" && (
        <p className="mt-5 max-w-[42rem] text-[0.9375rem]">
          {countryName(country)} belum punya daftar importir resmi, jadi buktinya dari situs perusahaan dan pameran.
        </p>
      )}
      {panel}
    </>
  );
}
