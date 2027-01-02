"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buttonClass } from "@/components/dashboard/button";
import { h1Class, textButtonClass } from "../classes";
import { countryName } from "../data";
import { thenFocus } from "../focus";
import { Icon } from "../icons";
import { notify } from "../store";
import { markFake, removeCompany, sameOwner, undoFake, useRemovals, type Removal } from "./removals";
import { dueText } from "./work";

export function RemovalsScreen() {
  const removals = useRemovals();
  const waiting = removals.filter(({ decision }) => decision === null);
  const decided = removals.filter(({ decision }) => decision !== null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { dialog, confirm } = useConfirmRemoval(heading);

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={h1Class}>
        {waiting.length > 0 ? `${waiting.length} perusahaan minta dihapus` : "Tidak ada permintaan yang menunggu"}
      </h1>
      <p className="mt-2 max-w-[44rem]">
        {waiting.length > 0
          ? "Sejak permintaannya masuk, perusahaannya sudah disembunyikan dari semua hasil. Yang Anda putuskan: benar dari perusahaannya, atau dari orang lain."
          : "Permintaan baru dari formulir publik akan muncul di sini, dengan tenggat tiga hari kerja."}
      </p>

      <ul className="mt-9">
        {waiting.map((request) => (
          <Request
            key={request.id}
            request={request}
            onRemove={() => confirm(request)}
            onFake={() => {
              thenFocus(() => markFake(request.id), heading);
              notify(`${request.company} tampil lagi di hasil riset.`);
            }}
          />
        ))}
      </ul>

      {decided.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-extrabold text-midnight">Sudah diputuskan</h2>
          <ul className="mt-2 divide-y divide-pasir border-y border-pasir">
            {decided.map(({ id, company, decision }) => (
              <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
                <p>
                  <strong className="font-bold text-midnight">{company}</strong>{" "}
                  {decision === "removed"
                    ? "dihapus beserta buktinya, dan tidak akan diambil lagi."
                    : "tampil lagi, karena permintaannya palsu."}
                </p>
                {decision === "fake" && (
                  <button
                    type="button"
                    onClick={() => {
                      thenFocus(() => undoFake(id), heading);
                      notify(`${company} disembunyikan lagi.`);
                    }}
                    className={`${textButtonClass} text-[0.9375rem]`}
                  >
                    Urungkan<span className="sr-only"> untuk {company}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {dialog}
    </>
  );
}

function Request(props: { request: Removal; onRemove: () => void; onFake: () => void }) {
  const { request, onRemove, onFake } = props;
  const { company, country, domain, senderDomain, since, dueIn, evidenceCount, results } = request;
  const same = sameOwner(senderDomain, domain);
  return (
    <li className="grid gap-x-12 gap-y-6 border-t-[1.5px] border-midnight py-8 @table:grid-cols-[17rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-2xl leading-tight font-extrabold text-midnight">{company}</h2>
        <p className="mt-2">
          {countryName(country)}. {since}.
        </p>
        <p className="font-semibold">Tenggatnya {dueText(dueIn).toLowerCase()}</p>
      </div>
      <div>
        {/* Dua domain yang dibandingkan: tersambung kalau sama, terputus kalau berbeda */}
        <div className="grid items-center gap-y-1 @compact:grid-cols-[minmax(0,auto)_minmax(3rem,7rem)_minmax(0,auto)] @compact:justify-start">
          <Domain label="Email pengirimnya" value={`@${senderDomain}`} />
          <span aria-hidden className="relative mx-auto h-9 w-[3px] @compact:mt-6 @compact:h-[3px] @compact:w-full">
            <span
              className={`absolute inset-0 ${same ? "bg-midnight" : "@compact:bg-[linear-gradient(90deg,var(--color-edge)_35%,transparent_35%_65%,var(--color-edge)_65%)] bg-[linear-gradient(var(--color-edge)_25%,transparent_25%_75%,var(--color-edge)_75%)]"}`}
            />
            {!same && <Icon name="close" className="absolute top-1/2 left-1/2 size-5 -translate-1/2 text-danger" />}
          </span>
          <Domain label="Situs perusahaannya" value={domain} />
        </div>
        <p className="mt-5 max-w-[42rem]">
          <strong className="font-bold text-midnight">
            {same ? "Domainnya sama." : "Domainnya berbeda."}
          </strong>{" "}
          {same
            ? "Yang mengirim memang memegang email perusahaan ini, jadi permintaannya kemungkinan besar sah."
            : "Siapa pun bisa memakai email seperti itu, termasuk pesaing. Telepon nomor kantor di situsnya untuk memastikan, jangan nomor yang ditulis di permintaan."}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" aria-haspopup="dialog" onClick={onRemove} className={buttonClass}>
            Sah, hapus datanya
          </button>
          <button type="button" onClick={onFake} className={buttonClass}>
            Palsu, tampilkan lagi
          </button>
          <p className="text-[0.9375rem] text-soft">
            {evidenceCount} bukti, pernah tampil di {results} riset
          </p>
        </div>
      </div>
    </li>
  );
}

const Domain = ({ label, value }: { label: string; value: string }) => (
  <p className="min-w-0">
    <span className="block text-sm">{label}</span>
    <span className="mt-1 inline-block max-w-full rounded-full bg-kertas px-4 py-2 font-bold break-words text-midnight">
      {value}
    </span>
  </p>
);

/** Hapus tidak bisa diurungkan, jadi ditanya sekali lagi. Sesudah dihapus, fokusnya pindah ke `heading`. */
function useConfirmRemoval(heading: React.RefObject<HTMLHeadingElement | null>) {
  const node = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [request, setRequest] = useState<Removal | null>(null);

  // Halaman yang ditinggalkan hanya disembunyikan oleh Next.js, jadi dialognya ditutup sendiri.
  useLayoutEffect(() => {
    const dialog = node.current;
    return () => dialog?.close();
  }, []);

  const dialog = (
    <dialog ref={node} closedby="any" aria-labelledby={titleId} className="confirm-dialog">
      {request && (
        <form method="dialog" className="p-6 sm:p-8">
          <h2 id={titleId} className="text-2xl leading-tight font-extrabold text-midnight">
            Hapus {request.company}?
          </h2>
          <p className="mt-3">
            Perusahaan ini dan {request.evidenceCount} buktinya dihapus dari Kairou, lalu tidak pernah diambil lagi.
            Email pengirimnya juga dihapus. Ini tidak bisa diurungkan.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                node.current?.close();
                thenFocus(() => removeCompany(request.id), heading);
                notify(`${request.company} dihapus.`);
              }}
              className="rounded-full bg-danger px-6 py-2.5 font-bold text-white transition-colors hover:bg-[#8f2a15]"
            >
              Hapus perusahaan
            </button>
            <button ref={cancel} type="submit" className={`${buttonClass} py-2.5`}>
              Jangan hapus
            </button>
          </div>
        </form>
      )}
    </dialog>
  );

  function confirm(next: Removal) {
    flushSync(() => setRequest(next));
    node.current?.showModal();
    // Fokusnya di pilihan yang tidak merusak apa pun.
    cancel.current?.focus();
  }
  return { dialog, confirm };
}
