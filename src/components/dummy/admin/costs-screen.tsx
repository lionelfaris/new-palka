"use client";

import { useId, useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { h1Class, mainButtonClass } from "../classes";
import { thenFocus } from "../focus";
import { Icon } from "../icons";
import { notify } from "../store";
import {
  costOf,
  DAYS,
  held,
  MAX_DAILY,
  MAX_PER_USER,
  MAX_RUN_USD,
  partsOf,
  RUN_USD,
  runsWithin,
  setLimits,
  useLimits,
  worstDay,
} from "./costs";
import { dayName, usd } from "./labels";
import { useUsers } from "./users";

const TODAY = DAYS.length - 1;

export function CostsScreen() {
  const saved = useLimits();
  const users = useUsers();
  // Batas yang sedang dicoba. Baru berlaku setelah disimpan.
  const [trial, setTrial] = useState(saved);
  const [day, setDay] = useState(TODAY);
  const result = useRef<HTMLHeadingElement>(null);
  const changed = trial.daily !== saved.daily || trial.perUser !== saved.perUser;

  const heldPerDay = DAYS.map((entry) => held(entry, trial.daily));
  const heldRuns = heldPerDay.reduce((sum, count) => sum + count, 0);
  const heldDays = heldPerDay.filter((count) => count > 0).length;
  const { exporters, runs } = worstDay(users, trial.perUser);
  const worst = runs * RUN_USD;
  const room = runsWithin(trial.daily);

  return (
    <>
      <h1 className={h1Class}>
        Hari ini {usd(costOf(DAYS[TODAY]))} dari {usd(saved.daily)}
      </h1>
      <p className="mt-2">Tarik titik coral untuk mencoba batas lain. Grafiknya menunjukkan riset mana yang tertahan.</p>

      <div className="mt-8 grid items-start gap-x-12 gap-y-10 @table:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <Chart limit={trial.daily} onLimit={(daily) => setTrial({ ...trial, daily })} day={day} onDay={setDay} />
          <DayDetail day={day} heldRuns={heldPerDay[day]} />
        </div>

        <section aria-live="polite" className="rounded-panel bg-kertas p-6 sm:p-7">
          <h2 ref={result} tabIndex={-1} className="text-2xl leading-tight font-extrabold text-midnight outline-none">
            {room > 0
              ? `Batas ${usd(trial.daily)} cukup untuk ${room} riset sehari`
              : `Batas ${usd(trial.daily)} menghentikan semua riset`}
          </h2>
          <p className="mt-3">
            {heldRuns > 0
              ? `Kalau batas ini dipakai 14 hari terakhir, ${heldRuns} riset di ${heldDays} hari akan tertahan sampai besoknya.`
              : "Kalau batas ini dipakai 14 hari terakhir, tidak ada riset yang tertahan."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-pasir pt-5">
            <span id="jatah-riset" className="font-bold text-midnight">
              Riset per eksportir, per hari
            </span>
            <div role="group" aria-labelledby="jatah-riset" className="flex items-center gap-1">
              <Step
                label="Kurangi satu riset"
                icon="minus"
                disabled={trial.perUser <= 1}
                onClick={() => setTrial({ ...trial, perUser: trial.perUser - 1 })}
              />
              <span className="w-10 text-center font-mono text-xl font-medium text-midnight">{trial.perUser}</span>
              <Step
                label="Tambah satu riset"
                icon="plus"
                disabled={trial.perUser >= MAX_PER_USER}
                onClick={() => setTrial({ ...trial, perUser: trial.perUser + 1 })}
              />
            </div>
          </div>
          <p className="mt-3">
            {`Kalau ${exporters} eksportir memakai semuanya di hari yang sama: ${runs} riset, ${usd(worst)}. `}
            {runs <= room
              ? "Masih di bawah batas."
              : `Melewati batas, jadi ${runs - room} riset terakhir akan tertahan.`}
          </p>

          {changed && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  thenFocus(() => setLimits(trial), result);
                  notify(`Batas baru disimpan: ${usd(trial.daily)} sehari, ${trial.perUser} riset per eksportir.`);
                }}
                className={mainButtonClass}
              >
                Simpan batas baru
              </button>
              <button
                type="button"
                onClick={() => thenFocus(() => setTrial(saved), result)}
                className={`${buttonClass} py-2.5`}
              >
                Kembalikan
              </button>
            </div>
          )}
        </section>
      </div>
      <p className="mt-10 max-w-[44rem] text-[0.9375rem] text-soft">
        Satu riset penuh sekitar {usd(RUN_USD)} dan berhenti sendiri di {usd(MAX_RUN_USD)}. Kalau batas harian tercapai,
        riset baru dijeda sampai pukul 00.00 WIB. Hasil lama tetap bisa dibuka.
      </p>
    </>
  );
}

const Step = (props: { label: string; icon: "minus" | "plus"; disabled: boolean; onClick: () => void }) => (
  <button
    type="button"
    aria-disabled={props.disabled}
    onClick={() => !props.disabled && props.onClick()}
    className="grid size-11 place-items-center rounded-full border-[1.5px] border-edge bg-white text-midnight transition-colors hover:border-midnight aria-disabled:cursor-default aria-disabled:border-pasir aria-disabled:text-edge"
  >
    <Icon name={props.icon} />
    <span className="sr-only">{props.label}</span>
  </button>
);

const percent = (value: number) => `${(value / MAX_DAILY) * 100}%`;

/** Empat belas hari dalam satu skala, mulai dari nol. Hari dipilih dengan klik atau tombol panah. */
function Chart(props: { limit: number; onLimit: (limit: number) => void; day: number; onDay: (day: number) => void }) {
  const { limit } = props;
  const group = useId();
  return (
    <figure>
      <figcaption className="sr-only">Biaya per hari selama 14 hari terakhir, dengan garis batas</figcaption>
      <div className="relative h-72 pr-13 pl-9 @table:h-96">
        {[2, 4, 6, 8].map((value) => (
          <span
            key={value}
            aria-hidden
            style={{ bottom: percent(value) }}
            className="absolute right-13 left-0 border-t border-pasir"
          >
            <span className="absolute -top-2.5 bg-white pr-2 font-mono text-xs text-soft">${value}</span>
          </span>
        ))}

        <fieldset className="relative flex h-full border-b-[1.5px] border-midnight">
          <legend className="sr-only">Pilih hari untuk melihat rinciannya</legend>
          {DAYS.map((entry, i) => {
            const stopped = held(entry, limit);
            const spent = costOf({ ...entry, runs: entry.runs - stopped });
            return (
              <label
                key={i}
                className="group relative flex flex-1 cursor-pointer flex-col items-center justify-end has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus"
              >
                <input
                  type="radio"
                  name={group}
                  checked={props.day === i}
                  onChange={() => props.onDay(i)}
                  className="sr-only"
                />
                <span className="sr-only">
                  {dayName(TODAY - i)}: {usd(costOf(entry))}, {entry.runs} riset
                  {stopped > 0 && `, ${stopped} tertahan`}
                </span>
                {stopped > 0 && (
                  <span
                    aria-hidden
                    style={{ height: percent(costOf(entry) - spent) }}
                    className="held-bar w-[76%] rounded-t-sm"
                  />
                )}
                <span
                  aria-hidden
                  style={{ height: percent(spent) }}
                  className={`w-[76%] bg-edge transition-colors group-hover:bg-midnight-soft group-has-checked:bg-midnight ${stopped > 0 ? "" : "rounded-t-sm"}`}
                />
              </label>
            );
          })}
        </fieldset>

        {/* Garis batas dan penggesernya. Tingginya dilebihkan setengah titik di kedua ujung supaya titiknya tepat di garis. */}
        <span
          aria-hidden
          style={{ bottom: percent(limit) }}
          className="pointer-events-none absolute right-8 left-9 translate-y-1/2 border-t-[3px] border-midnight"
        >
          <span className="absolute -top-8 left-0 rounded-full bg-midnight px-2.5 py-0.5 text-sm font-bold text-kertas">
            Batas {usd(limit)}
          </span>
        </span>
        <input
          type="range"
          aria-label="Batas biaya per hari"
          aria-valuetext={usd(limit)}
          min={0}
          max={MAX_DAILY}
          step={0.5}
          value={limit}
          onChange={(event) => props.onLimit(Number(event.target.value))}
          className="limit-slider absolute -top-3.5 right-0 h-[calc(100%+1.75rem)]"
        />
      </div>
      <div aria-hidden className="mt-2 flex justify-between pr-13 pl-9 text-sm text-soft">
        <span>{dayName(TODAY)}</span>
        <span>Hari ini</span>
      </div>
    </figure>
  );
}

function DayDetail({ day, heldRuns }: { day: number; heldRuns: number }) {
  const entry = DAYS[day];
  return (
    <section className="mt-7">
      <h2 className="text-lg font-extrabold text-midnight">
        {dayName(TODAY - day)}: {usd(costOf(entry))}
      </h2>
      <p>
        {entry.runs === 0 ? "Tidak ada riset" : `${entry.runs} riset`}
        {heldRuns > 0 && `, ${heldRuns} di antaranya akan tertahan dengan batas ini`}.
      </p>
      <dl className="mt-4 grid gap-x-8 gap-y-3 border-t border-pasir pt-4 @compact:grid-cols-3">
        {partsOf(entry).map(({ label, usd: value }) => (
          <div key={label} className="flex justify-between gap-4 @compact:block">
            <dt className="text-[0.9375rem]">{label}</dt>
            <dd className="font-mono text-lg font-medium text-midnight">{usd(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
