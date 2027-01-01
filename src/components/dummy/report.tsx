"use client";

import Link from "next/link";
import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { h1Class } from "./classes";
import { prospectById } from "./data";
import { explainStage, Funnel } from "./funnel";
import { FUNNEL, funnelStages, REPLIED, STATUSES, useDummy } from "./store";

export function ReportScreen() {
  const { saved } = useDummy();
  const [stage, setStage] = useState(REPLIED);
  const stages = funnelStages(saved);
  const { title, text } = explainStage(stages, stage);
  const here = saved.filter(({ status }) => status === stage);

  return (
    <>
      <h1 className={h1Class}>
        Corong bulan ini
      </h1>
      <p className="mt-2">
        Dari <span className="font-mono font-medium">{formatNumber(FUNNEL.checked)}</span> perusahaan yang diperiksa. Klik
        satu tahap untuk melihat artinya.
      </p>

      <div className="mt-8 grid items-start gap-x-12 gap-y-8 @table:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <Funnel stages={stages} selected={stage} onSelect={setStage} />
          <p className="mt-3 font-mono text-xs text-soft uppercase">Angka contoh</p>
        </div>

        <section aria-live="polite" className="rounded-panel bg-kertas p-6 sm:p-7">
          <h2 className="text-2xl leading-tight font-extrabold text-midnight">{title}</h2>
          <p className="mt-2">{text}</p>
          {here.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-bold tracking-normal text-midnight">{STATUSES[stage]} di Daftar Anda</h3>
              <ul className="mt-1 divide-y divide-pasir">
                {here.map(({ id }) => (
                  <li key={id} className="flex flex-wrap justify-between gap-x-4 py-2.5">
                    <span className="font-semibold">{prospectById(id).name}</span>
                    <span>{prospectById(id).city}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link href="/daftar" className="mt-5 inline-block font-bold">
            Buka Daftar
          </Link>
        </section>
      </div>
    </>
  );
}
