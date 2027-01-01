"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { mainButtonClass } from "./classes";
import { countryName, prospectById, type Prospect } from "./data";
import { Icon } from "./icons";
import { CHECK_LABEL, EVIDENCE_LABEL, fitLabel, ROLE_LABEL, SCORE_PARTS } from "./labels";
import { canWriteTo } from "./message";
import { Buyer, MonthTrack, Risk, StatusPill } from "./parts";
import { remove, save, statusOf, useDummy, writeTo } from "./store";

/** Panel bukti di sisi kanan. Dipakai di Cari prospek dan di Daftar. */
export function useProspectPanel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [id, setId] = useState<string | null>(null);

  // Halaman yang ditinggalkan hanya disembunyikan oleh Next.js, jadi panelnya ditutup sendiri.
  useLayoutEffect(() => {
    const node = dialog.current;
    return () => node?.close();
  }, []);

  function open(next: string) {
    setId(next);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  // Safari belum mengenal closedby="any". Tekan dan lepas harus sama-sama di luar panel.
  const pressedOutside = useRef(false);
  const outside = (event: React.PointerEvent<HTMLDialogElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientX < box.left || event.clientY < box.top || event.clientX > box.right || event.clientY > box.bottom;
  };

  const panel = (
    <dialog
      ref={dialog}
      closedby="any"
      aria-labelledby={titleId}
      className="side-panel"
      onPointerDown={(event) => {
        pressedOutside.current = outside(event);
      }}
      onPointerUp={(event) => {
        if (pressedOutside.current && outside(event) && !("closedBy" in HTMLDialogElement.prototype)) {
          event.currentTarget.close();
        }
      }}
    >
      {id && (
        <Evidence key={id} titleId={titleId} prospect={prospectById(id)} onClose={() => dialog.current?.close()} />
      )}
    </dialog>
  );
  return { panel, open };
}

const h2 = "text-lg font-extrabold text-midnight";

function Evidence(props: { titleId: string; prospect: Prospect; onClose: () => void }) {
  const { prospect } = props;
  const router = useRouter();
  const { saved } = useDummy();
  const status = statusOf(saved, prospect.companyId);

  return (
    <div className="@container flex min-h-full flex-col">
      <header className="top-0 z-1 flex items-start justify-between gap-4 border-b border-pasir bg-white px-5 py-4 tall:sticky sm:px-8 sm:py-5">
        <div>
          <h1 id={props.titleId} className="text-2xl leading-tight font-extrabold text-midnight sm:text-[1.75rem]">
            {prospect.name}
          </h1>
          <p className="mt-1.5">
            {prospect.city}, {countryName(prospect.country)}. {ROLE_LABEL[prospect.role]}.
          </p>
        </div>
        <button
          type="button"
          onClick={props.onClose}
          className="-mr-1 grid size-11 shrink-0 place-items-center rounded-full bg-kertas text-midnight transition-colors hover:bg-pasir"
        >
          <Icon name="close" />
          <span className="sr-only">Tutup</span>
        </button>
      </header>

      <div className="flex-1 space-y-9 px-5 py-7 sm:px-8">
        <section>
          <h2 className={h2}>Kenapa dihubungi</h2>
          {prospect.months && (
            <figure className="mt-4">
              <MonthTrack months={prospect.months} />
              <figcaption className="mt-2 text-sm text-soft">Bulan impor, November 2025 sampai Oktober 2026</figcaption>
            </figure>
          )}
          <ul className="mt-4 divide-y divide-pasir border-y border-pasir">
            {prospect.evidence.map((item) => (
              <li key={item.id} className="py-4">
                <p className="font-bold text-midnight">{item.summary}</p>
                {item.quote && (
                  <blockquote lang="en" className="mt-2 rounded-card bg-kertas px-4 py-3">
                    “{item.quote}”
                  </blockquote>
                )}
                <p className="mt-2 text-sm text-soft">
                  {EVIDENCE_LABEL[item.type]} (contoh), dibaca 28 Desember 2026
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-soft">Di versi jadi, setiap bukti punya tautan ke halaman sumbernya.</p>
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className={h2}>Skor kecocokan</h2>
            <p className="font-bold text-midnight">
              <span className="font-mono text-xl font-medium">{prospect.matchScore}</span> {fitLabel(prospect.matchScore)}
            </p>
          </div>
          <dl className="mt-4 space-y-3">
            {SCORE_PARTS.map(({ key, label, max }) => (
              <div key={key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5">
                <dt>{label}</dt>
                <dd className="font-mono text-sm">
                  {prospect.scoreParts[key]}
                  <span className="text-soft">
                    <span aria-hidden>/</span>
                    <span className="sr-only"> dari </span>
                    {max}
                  </span>
                </dd>
                <div aria-hidden className="col-span-2 h-1.5 overflow-hidden rounded-full bg-pasir">
                  <div
                    className="h-full rounded-full bg-midnight"
                    style={{ width: `${(prospect.scoreParts[key] / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className={h2}>Indikasi risiko</h2>
          <p className="mt-2 font-semibold">
            <Risk prospect={prospect} full />
          </p>
          <ul className="mt-4 divide-y divide-pasir border-y border-pasir">
            {prospect.riskChecks.map((check) => (
              <li key={check.code} className="grid gap-x-5 py-3 @compact:grid-cols-[13rem_1fr]">
                <span className={`font-semibold ${check.result === "flag" ? "text-danger" : ""}`}>
                  {CHECK_LABEL[check.code]}
                  {check.result === "flag" && ": perlu dicek"}
                </span>
                <span className={check.result === "unknown" ? "text-soft" : ""}>{check.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-soft">Yang diperiksa hanya perusahaannya, bukan pemilik atau direkturnya.</p>
        </section>

        <section>
          <h2 className={h2}>Siapa yang dihubungi</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-card border border-pasir p-4">
            <Buyer prospect={prospect} />
            <p className="text-sm">
              {prospect.contactEmail ?? (prospect.contactUrl ? "Lewat formulir di situsnya" : "Kontak belum ditemukan")}
            </p>
          </div>
        </section>
      </div>

      <footer className="bottom-0 flex flex-wrap items-center gap-3 border-t border-pasir bg-white px-5 py-4 tall:sticky sm:px-8">
        {canWriteTo(prospect.companyId) ? (
          <button
            type="button"
            onClick={() => {
              writeTo(prospect.companyId);
              router.push("/pesan");
            }}
            className={mainButtonClass}
          >
            Tulis pesan
          </button>
        ) : (
          <p className="w-full text-sm">Draf pesan untuk Arab Saudi belum dibuka, karena aturannya masih diteliti.</p>
        )}
        {status === null ? (
          <button type="button" onClick={() => save(prospect.companyId, prospect.name)} className={buttonClass}>
            Simpan ke Daftar
          </button>
        ) : (
          <>
            <button type="button" onClick={() => remove(prospect.companyId, prospect.name)} className={buttonClass}>
              Hapus dari Daftar
            </button>
            {/* Di HP bilahnya cukup satu baris. Statusnya sudah terlihat di daftar di belakang panel. */}
            <span className="max-sm:hidden">
              <StatusPill status={status} />
            </span>
          </>
        )}
      </footer>
    </div>
  );
}
