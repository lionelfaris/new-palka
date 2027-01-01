"use client";

import { useState } from "react";
import { Trail } from "@/components/brand/trail";
import { buttonClass } from "@/components/dashboard/button";
import { prospectByName } from "@/components/dummy/data";
import { explainStage, Funnel } from "@/components/dummy/funnel";
import { Icon } from "@/components/dummy/icons";
import { fitLabel } from "@/components/dummy/labels";
import { reasonsFor, writeMessage } from "@/components/dummy/message";
import { Buyer, MonthTrack, Risk, StatusTrack } from "@/components/dummy/parts";
import { CONTACTED, FUNNEL, NEXT_STEPS, REPLIED } from "@/components/dummy/store";
import { formatNumber } from "@/lib/format";

// Empat potongan produk untuk penjelasan di halaman depan. Isinya muncul menurut langkah yang sedang diputar (0, 1, 2),
// dan semuanya bisa diklik. Perubahannya hanya berlaku di sini, tidak ikut ke layar produk.

function Reveal(props: { on: boolean; delay?: number; className?: string; children: React.ReactNode }) {
  return (
    <div
      data-on={props.on}
      style={{ transitionDelay: props.on ? `${props.delay ?? 0}ms` : "0ms" }}
      className={`reveal ${props.className ?? ""}`}
    >
      {props.children}
    </div>
  );
}

const SampleTag = () => <p className="mt-auto pt-4 font-mono text-xs text-soft uppercase">Data contoh</p>;

// ---------- Cari prospek ----------
const FOUND = [
  "Contoh Charcoal Ltd",
  "Contoh Shisha Supplies Ltd",
  "Contoh Import Export Ltd",
  "Contoh Hookah Lounge Group Ltd",
].map(prospectByName);

export function SearchDemo({ step }: { step: number }) {
  const [opened, setOpened] = useState(FOUND[0].companyId);
  return (
    <>
      <p className="ml-auto w-fit max-w-[26rem] rounded-card rounded-br-[0.3rem] bg-midnight px-4 py-2.5 font-medium text-kertas">
        Siapa buyer briket arang tempurung di Inggris?
      </p>
      <div className="mt-5 space-y-2 font-semibold text-midnight">
        <Reveal on={step >= 1} className="flex items-start gap-2.5">
          <Icon name="check" className="mt-0.5 size-5" />
          <span>
            Kode HS <span className="font-mono font-medium">4402.20</span>, arang dari tempurung
          </span>
        </Reveal>
        <Reveal on={step >= 1} delay={800} className="flex items-start gap-2.5">
          <Icon name="check" className="mt-0.5 size-5" />
          <span className="flex flex-wrap items-center gap-x-2.5">
            {formatNumber(FUNNEL.checked)} perusahaan diperiksa <Trail still /> <span>{FUNNEL.stages[0]} cocok</span>
          </span>
        </Reveal>
      </div>

      <ul className="mt-5 border-t border-pasir">
        {FOUND.map((prospect, i) => {
          const open = prospect.companyId === opened;
          return (
            <li key={prospect.companyId} className={`border-b border-pasir ${i === 3 ? "@max-compact:hidden" : ""}`}>
              <Reveal on={step >= 2} delay={i * 110}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpened(prospect.companyId)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-1 py-2.5 text-left transition-colors hover:bg-kertas @compact:grid-cols-[minmax(0,1fr)_8.5rem_12.5rem]"
                >
                  <span className={open ? "font-extrabold text-midnight" : "font-semibold text-midnight"}>
                    {prospect.name}
                  </span>
                  <span className="flex items-baseline gap-2">
                    <span className="sr-only">Kecocokan</span>
                    <span className="font-mono text-lg font-medium text-midnight">{prospect.matchScore}</span>
                    <span className="text-sm font-semibold @max-compact:hidden">{fitLabel(prospect.matchScore)}</span>
                  </span>
                  <span className="text-sm @max-compact:col-span-2">
                    <span className="sr-only">Risiko: </span>
                    <Risk prospect={prospect} />
                  </span>
                </button>
                {open && (
                  <div className="px-1 pt-1 pb-4">
                    <p className="text-[0.9375rem]">
                      {prospect.topEvidence.summary}. {prospect.city}.
                    </p>
                    {prospect.months && (
                      <div className="mt-3 max-w-[30rem]">
                        <MonthTrack months={prospect.months} />
                      </div>
                    )}
                  </div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
      <SampleTag />
    </>
  );
}

// ---------- Daftar ----------
const LISTED = ["Contoh Charcoal Ltd", "Contoh Shisha Supplies Ltd", "Contoh Grill & Co Ltd", "Contoh Kolen B.V."].map(
  prospectByName,
);
/** Yang pertama baru disimpan, lalu statusnya maju di langkah kedua. */
const SCRIPT = [
  [0, 1, 0, 3],
  [2, 1, 0, 3],
  [2, 1, 0, 3],
];

export function ListDemo({ step }: { step: number }) {
  const [moved, setMoved] = useState<Record<string, number>>({});
  return (
    <>
      <ul className="border-t border-pasir">
        {LISTED.map(({ companyId, name, city }, i) => {
          const status = moved[companyId] ?? SCRIPT[step][i];
          const due = step === 2 && status === CONTACTED;
          return (
            <li key={companyId} className={`border-b border-pasir ${i === 3 ? "@max-compact:hidden" : ""}`}>
              <div className="grid items-center gap-x-5 gap-y-2 py-4 @compact:grid-cols-[minmax(0,1fr)_23rem]">
                <div>
                  <p className="font-bold text-midnight">{name}</p>
                  <p className="text-[0.9375rem]">
                    {step < 2 ? (
                      i === 0 && step === 0 ? "Baru disimpan dari hasil pencarian" : city
                    ) : (
                      <span className={due ? "-mx-1.5 rounded-md bg-coral-soft px-1.5 py-0.5 font-semibold" : ""}>
                        {NEXT_STEPS[status]}
                      </span>
                    )}
                  </p>
                </div>
                <StatusTrack
                  name={name}
                  status={status}
                  onChange={(value) => setMoved({ ...moved, [companyId]: value })}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <SampleTag />
    </>
  );
}

// ---------- Pesan ----------
const RECIPIENT = prospectByName("Contoh Shisha Supplies Ltd");
const REASONS = reasonsFor(RECIPIENT);

export function MessageDemo({ step }: { step: number }) {
  const [reason, setReason] = useState(0);
  const [copied, setCopied] = useState<number | null>(null);
  const message = writeMessage(RECIPIENT, REASONS[reason], "en");
  const [greeting, , offer] = message.body.split("\n\n");

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <Buyer prospect={RECIPIENT} />
        <p className="text-[0.9375rem]">
          {RECIPIENT.name}, {RECIPIENT.city}
        </p>
      </div>
      <div role="group" aria-label="Alasan menghubungi" className="mt-5 flex flex-wrap gap-2">
        {REASONS.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={reason === i}
            onClick={() => setReason(i)}
            className={`${buttonClass} aria-pressed:border-midnight aria-pressed:bg-midnight aria-pressed:text-kertas`}
          >
            {label}
          </button>
        ))}
      </div>
      <Reveal on={step >= 1}>
        <div lang="en" className="mt-5 space-y-3 rounded-card bg-kertas p-5 leading-relaxed">
          <p className="font-bold text-midnight">{message.subject}</p>
          <p>{greeting}</p>
          <p>
            <span className="rounded-md bg-coral-soft box-decoration-clone px-1.5 py-0.5 font-semibold">
              {REASONS[reason].sentence.en}
            </span>
          </p>
          <p className="@max-compact:line-clamp-2">{offer}</p>
        </div>
      </Reveal>
      <Reveal on={step >= 2}>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            className={`${buttonClass} inline-flex items-center gap-2`}
            onClick={() =>
              navigator.clipboard.writeText(`${message.subject}\n\n${message.body}`).then(
                () => setCopied(reason),
                () => setCopied(null),
              )
            }
          >
            <Icon name={copied === reason ? "check" : "copy"} className="size-4.5" />
            {copied === reason ? "Tersalin" : "Salin pesan"}
          </button>
          <p className="text-[0.9375rem]">Kairou tidak mengirim pesan atas nama Anda.</p>
        </div>
      </Reveal>
      <SampleTag />
    </>
  );
}

// ---------- Laporan ----------
export function ReportDemo({ step }: { step: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const stage = picked ?? (step === 2 ? REPLIED : -1);
  const note = stage < 0 ? null : explainStage(FUNNEL.stages, stage);

  return (
    <>
      <p className="text-xl font-extrabold text-midnight">Corong bulan ini</p>
      <p className="mt-1 mb-4">Dari {formatNumber(FUNNEL.checked)} perusahaan yang diperiksa</p>
      <Funnel stages={FUNNEL.stages} selected={stage} onSelect={setPicked} shown={step === 0 ? 1 : 4} />
      <div className="mt-5 min-h-28">
        {note && (
          <div className="rounded-card bg-kertas p-5">
            <p className="text-lg font-extrabold text-midnight">{note.title}</p>
            <p className="mt-1">{note.text}</p>
          </div>
        )}
      </div>
      <SampleTag />
    </>
  );
}
