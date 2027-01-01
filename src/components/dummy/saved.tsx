"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonClass } from "@/components/dashboard/button";
import { h1Class, mainButtonClass } from "./classes";
import { savedToCsv } from "./csv";
import { countryName, prospectById } from "./data";
import { canWriteTo } from "./message";
import { StatusTrack } from "./parts";
import { useProspectPanel } from "./prospect-panel";
import { NEXT_STEPS, REPLIED, setStatus, STATUSES, useDummy, writeTo } from "./store";

const columns = "@table:grid-cols-[minmax(0,1.1fr)_26rem_minmax(0,1fr)]";

/** Tanda waspada dari SPEC.md bagian 12.1. Muncul begitu buyer membalas. */
const WARNINGS = [
  "langsung setuju dengan harga berapa pun, tanpa menawar",
  "minta barang dikirim dulu, lalu dibayar penuh setelah tiba",
  "mengundang Anda ke negaranya untuk membuka barang bersama",
  "minta dokumen asli, terutama Bill of Lading, sebelum kewajibannya dipenuhi",
];

export function SavedScreen() {
  const router = useRouter();
  const { saved } = useDummy();
  const { panel, open } = useProspectPanel();
  const next = saved.find(({ id, status }) => status === 0 && canWriteTo(id));

  function write(id: string) {
    writeTo(id);
    router.push("/pesan");
  }

  function download() {
    const url = URL.createObjectURL(new Blob([savedToCsv(saved)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "daftar-prospek-contoh.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className={h1Class}>
            Daftar prospek
          </h1>
          <p className="mt-2">Klik titiknya saat prospek Anda maju satu langkah.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={download} disabled={saved.length === 0} className={buttonClass}>
            Unduh CSV
          </button>
          {next && (
            <button type="button" onClick={() => write(next.id)} className={mainButtonClass}>
              Tulis pesan
            </button>
          )}
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="mt-10 rounded-card bg-kertas p-6">
          <p className="text-lg font-bold text-midnight">Daftar Anda masih kosong</p>
          <p className="mt-1">Simpan perusahaan dari hasil pencarian, lalu catat kemajuannya di sini.</p>
          <Link href="/cari" className="mt-4 inline-block font-bold">
            Cari prospek
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <div
            aria-hidden
            className={`hidden gap-x-6 border-b-[1.5px] border-midnight pb-2 text-sm font-semibold text-soft @table:grid ${columns}`}
          >
            <span>Perusahaan</span>
            <span className="grid grid-cols-4 text-center">
              {STATUSES.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </span>
            <span>Langkah berikutnya</span>
          </div>
          <ul>
            {saved.map(({ id, status }) => {
              const prospect = prospectById(id);
              return (
                <li key={id} className={`grid items-center gap-x-6 gap-y-3 border-b border-pasir py-5 ${columns}`}>
                  <div>
                    <h2 className="text-lg leading-snug font-bold tracking-normal text-midnight">
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => open(id)}
                        className="text-left hover:underline"
                      >
                        {prospect.name}
                      </button>
                    </h2>
                    <p className="text-[0.9375rem]">
                      [Nama buyer], {prospect.buyer.toLowerCase()}
                      <span className="block">
                        {prospect.city}, {countryName(prospect.country)}
                      </span>
                    </p>
                  </div>
                  <StatusTrack
                    name={prospect.name}
                    status={status}
                    onChange={(value) => setStatus(id, value, prospect.name)}
                  />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.9375rem]">
                    {(status > 0 || !canWriteTo(id)) && <span>{NEXT_STEPS[status]}</span>}
                    {status < REPLIED && canWriteTo(id) && (
                      <button
                        type="button"
                        onClick={() => write(id)}
                        className="py-1 font-bold text-midnight underline decoration-edge decoration-[1.5px] underline-offset-3 hover:decoration-current"
                      >
                        {status === 0 ? NEXT_STEPS[0] : "Tulis follow-up"}
                        <span className="sr-only"> untuk {prospect.name}</span>
                      </button>
                    )}
                  </div>
                  {status === REPLIED && (
                    <details className="group rounded-card bg-kertas px-5 py-3.5 @table:col-span-3">
                      <summary className="cursor-pointer font-bold text-midnight">
                        Sebelum membalas, kenali tanda waspadanya
                      </summary>
                      <p className="mt-3">Berhati-hatilah kalau buyer:</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {WARNINGS.map((text) => (
                          <li key={text}>{text}</li>
                        ))}
                      </ul>
                      <p className="mt-3 pb-1">
                        Kalau ragu, minta bantuan ITPC atau Atase Perdagangan. Pakai kontrak tertulis, dan L/C atau
                        transfer dengan uang muka.
                      </p>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {panel}
    </>
  );
}
