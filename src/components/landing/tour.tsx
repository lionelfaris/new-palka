"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { Icon } from "@/components/dummy/icons";
import { ListDemo, MessageDemo, ReportDemo, SearchDemo } from "./tour-demos";

const TABS = [
  {
    label: "Cari prospek",
    short: "Cari",
    href: "/cari",
    title: "Daftar pendek yang layak dikejar",
    Demo: SearchDemo,
    steps: [
      { title: "Tulis produk Anda", text: "Pakai bahasa biasa. Kairou mencarikan kode HS-nya." },
      { title: "Kairou menyaring", text: "Yang tidak cocok tidak ikut masuk ke hasil." },
      { title: "Baca alasannya", text: "Setiap nama datang dengan bukti. Risikonya dinilai terpisah." },
    ],
  },
  {
    label: "Daftar",
    short: "Daftar",
    href: "/daftar",
    title: "Semua prospek di satu jalur",
    Demo: ListDemo,
    steps: [
      { title: "Simpan yang menarik", text: "Satu klik dari hasil pencarian." },
      { title: "Pindahkan statusnya", text: "Satu klik: cocok, dihubungi, dibalas, sampai meeting." },
      { title: "Lihat langkah berikutnya", text: "Yang belum membalas ditandai, supaya tidak terlewat." },
    ],
  },
  {
    label: "Pesan",
    short: "Pesan",
    href: "/pesan",
    title: "Ditulis untuk satu buyer, bukan seratus",
    Demo: MessageDemo,
    steps: [
      { title: "Pilih alasannya", text: "Diambil dari bukti, bukan dikarang." },
      { title: "Kairou menulis drafnya", text: "Pendek dan sopan, dalam bahasa Inggris atau Belanda." },
      { title: "Anda yang mengirim", text: "Periksa, salin, lalu kirim dari email Anda sendiri." },
    ],
  },
  {
    label: "Laporan",
    short: "Laporan",
    href: "/laporan",
    title: "Lihat di mana prospek Anda berhenti",
    Demo: ReportDemo,
    steps: [
      { title: "Mulai dari yang cocok", text: "Dari 1.240 perusahaan, 86 layak dikejar." },
      { title: "Ikuti sampai meeting", text: "Berapa yang dihubungi, dibalas, dan bertemu." },
      { title: "Cari yang macet", text: "Klik satu tahap untuk tahu apa yang perlu dikerjakan." },
    ],
  },
];
const LAST = 2;
const STEP_MS = [3000, 3600, 5200];

/**
 * auto: berputar terus ke tab berikutnya. once: tab yang dipilih diputar sekali, lalu berhenti.
 * off: diam. Ini juga keadaan awal di HTML, jadi tanpa JavaScript isi tab pertama tetap terlihat utuh.
 */
type Mode = "auto" | "once" | "off";

export function Tour() {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(false);
  const [{ tab, step }, setAt] = useState({ tab: 0, step: LAST });
  const [mode, setMode] = useState<Mode>("off");
  const [inView, setInView] = useState(false);

  // Mulai sendiri saat terlihat, kecuali pengunjung meminta gerakan dikurangi.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (touched.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        touched.current = true;
        setAt({ tab: 0, step: 0 });
        setMode("auto");
      },
      // Terlihat = menyentuh bagian tengah layar. Di HP kotaknya lebih tinggi dari layar, jadi persentase tidak bisa dipakai.
      { rootMargin: "-30% 0px" },
    );
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mode === "off" || !inView) return;
    const timer = setTimeout(() => {
      if (step < LAST) setAt({ tab, step: step + 1 });
      else if (mode === "auto") setAt({ tab: (tab + 1) % TABS.length, step: 0 });
      else setMode("off");
    }, STEP_MS[step]);
    return () => clearTimeout(timer);
  }, [tab, step, mode, inView]);

  function stop() {
    touched.current = true;
    setMode("off");
  }

  function pickTab(next: number) {
    touched.current = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAt({ tab: next, step: still ? LAST : 0 });
    setMode(still ? "off" : "once");
  }

  function toggle() {
    touched.current = true;
    if (mode !== "off") return setMode("off");
    // Yang sudah selesai diputar dilanjutkan ke tab berikutnya.
    if (step === LAST) setAt({ tab: (tab + 1) % TABS.length, step: 0 });
    setMode("auto");
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const next = {
      ArrowRight: (tab + 1) % TABS.length,
      ArrowLeft: (tab + TABS.length - 1) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pickTab(next);
    tabs.current[next]?.focus();
  }

  const playing = mode !== "off";

  return (
    <div ref={box} className="rounded-panel bg-pasir p-3 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 sm:gap-x-6">
        <div
          role="tablist"
          aria-label="Yang dikerjakan Kairou"
          onKeyDown={onKeyDown}
          onFocus={stop}
          className="-m-1.5 flex min-w-0 gap-1 overflow-x-auto p-1.5 sm:gap-2"
        >
          {TABS.map(({ label, short }, i) => (
            <button
              key={label}
              ref={(node) => {
                tabs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-${i}`}
              aria-selected={tab === i}
              tabIndex={tab === i ? 0 : -1}
              onClick={() => pickTab(i)}
              // Garis bawahnya hanya terlihat di mode kontras tinggi, saat warna latar dihapus oleh sistem.
              className="relative flex-none rounded-full bg-white px-2.5 py-2.5 text-sm leading-5 font-bold text-midnight transition-colors after:absolute after:inset-x-4 after:bottom-1 after:border-b-2 after:border-transparent not-aria-selected:after:hidden hover:bg-kertas aria-selected:bg-midnight aria-selected:text-kertas sm:px-5 sm:text-[0.9375rem]"
            >
              <span className="sm:hidden">{short}</span>
              <span className="max-sm:hidden">{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggle}
          className={`${buttonClass} ml-auto inline-flex min-h-10 items-center gap-1.5 border-transparent! bg-transparent! max-sm:px-2!`}
        >
          <Icon name={playing ? "pause" : "play"} className="size-4.5" />
          <span className="max-sm:sr-only">{playing ? "Jeda" : "Putar"}</span>
        </button>
      </div>

      {/* Keempat panel menempati sel yang sama, jadi tingginya tetap saat tabnya berganti */}
      <div className="mt-5 grid sm:mt-7">
        {TABS.map(({ label, title, href, steps, Demo }, i) => {
          const selected = tab === i;
          const shown = selected ? step : 0;
          return (
            <div
              key={label}
              role="tabpanel"
              aria-labelledby={`${id}-${i}`}
              // Berhenti begitu fokus masuk, supaya panelnya tidak berganti saat sedang dipakai
              onFocus={stop}
              className={`flex flex-col [grid-area:1/1] lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:gap-x-10 xl:grid-cols-[23rem_minmax(0,1fr)] ${selected ? "" : "invisible"}`}
            >
              <h3 className="px-2 text-[1.625rem] leading-[1.12] font-extrabold text-midnight lg:px-3 lg:pt-3 lg:text-[2.125rem]">
                {title}
              </h3>
              <ol className="mt-4 px-2 lg:mt-7 lg:px-3">
                {steps.map((item, n) => {
                  const active = shown === n;
                  return (
                    <li key={item.title}>
                      <button
                        type="button"
                        aria-current={active ? "step" : undefined}
                        onClick={() => {
                          stop();
                          setAt({ tab: i, step: n });
                        }}
                        className="relative block w-full rounded-r-xl py-2.5 pr-3 pl-5 text-left transition-colors hover:bg-kertas/70"
                      >
                        <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] overflow-hidden bg-midnight/20">
                          {active && (
                            <span
                              key={`${tab}-${step}-${mode}`}
                              className={`block h-full bg-midnight ${playing && inView ? "rail" : ""}`}
                              style={{ "--for": `${STEP_MS[n]}ms` } as React.CSSProperties}
                            />
                          )}
                        </span>
                        <span className={`block text-midnight ${active ? "font-extrabold" : "font-semibold"}`}>
                          {item.title}
                        </span>
                        {/* Di HP hanya langkah yang aktif yang terbuka, supaya demonya ikut terlihat */}
                        <span className={`mt-0.5 block text-[0.9375rem] ${active ? "max-lg:min-h-[2lh]" : "max-lg:hidden"}`}>
                          {item.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div
                onPointerDown={stop}
                className="@container mt-5 flex min-w-0 flex-1 flex-col rounded-card bg-white p-4 sm:p-7 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0"
              >
                <Demo step={shown} />
              </div>
              <p className="px-2 pt-4 pb-2 lg:row-start-3 lg:self-end lg:pb-3 lg:pl-8">
                <Link href={href} className="font-bold text-midnight">
                  Coba layar {label}
                </Link>
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
