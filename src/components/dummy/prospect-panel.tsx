"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { mainButtonClass } from "./classes";
import { countryName, prospectById, type Prospect } from "./data";
import { Icon } from "./icons";
import { ROLE_LABEL } from "./labels";
import { canWriteTo } from "./message";
import { Buyer, StatusPill } from "./parts";
import { Reasons, RiskChecks, Score, sectionClass } from "./prospect-sections";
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
        <Reasons prospect={prospect} title="Kenapa dihubungi" />
        <Score prospect={prospect} />
        <RiskChecks prospect={prospect} />

        <section>
          <h2 className={sectionClass}>Siapa yang dihubungi</h2>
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
