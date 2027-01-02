"use client";

import { useRef, useState } from "react";
import { useChatSession } from "@/components/chat/chat-provider";
import { filterImporters } from "@/lib/filter-importers";
import { formatNumber, monthLong, monthShort, splitMonth } from "@/lib/format";
import type { Importer } from "@/server/importers/summarize";
import { buttonClass } from "./button";

const FIRST_ROWS = 20;
const BAR_MAX_PX = 36;

type Props = {
  window: number[];
  importers: Importer[];
  regular: number;
  /** Saringan awal, dari AI atau dari tautan. Setelah itu user bebas mengubahnya. */
  onlyRegular: boolean;
  search: string;
  /** Tampilkan tombol untuk menanyakan satu perusahaan ke AI. */
  canAsk: boolean;
};
type Tip = { x: number; y: number; month: number; recorded: boolean };

export function ImporterTable(props: Props) {
  const { resultCount } = useChatSession();
  // Hasil baru dari AI mengatur ulang saringan, juga kalau isinya sama dengan hasil sebelumnya.
  return <Table key={`${resultCount}-${props.onlyRegular}-${props.search}`} {...props} />;
}

function Table({ window: months, importers, regular, canAsk, ...initial }: Props) {
  const [onlyRegular, setOnlyRegular] = useState(initial.onlyRegular);
  const [query, setQuery] = useState(initial.search);
  const [showAll, setShowAll] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  const matches = filterImporters(importers, { onlyRegular, search: query });
  const rows = showAll ? matches : matches.slice(0, FIRST_ROWS);
  const counts = months.map((month) => matches.filter((importer) => importer.months.includes(month)).length);
  const highest = Math.max(1, ...counts);

  function showTip(event: React.PointerEvent) {
    const cell = (event.target as Element).closest<HTMLElement>("td[data-month]");
    if (!cell || !frame.current) return setTip(null);
    const box = cell.getBoundingClientRect();
    const origin = frame.current.getBoundingClientRect();
    setTip({
      x: box.left - origin.left + box.width / 2,
      y: box.top - origin.top,
      month: Number(cell.dataset.month),
      recorded: cell.dataset.recorded === "true",
    });
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <fieldset className="flex rounded-full bg-kertas p-1 @max-compact:w-full">
          <legend className="sr-only">Importir yang ditampilkan</legend>
          <FilterOption checked={!onlyRegular} onSelect={() => setOnlyRegular(false)}>
            Semua ({formatNumber(importers.length)})
          </FilterOption>
          <FilterOption checked={onlyRegular} onSelect={() => setOnlyRegular(true)}>
            Rutin ({formatNumber(regular)})
          </FilterOption>
        </fieldset>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari nama atau kota"
          aria-label="Cari nama atau kota"
          className="w-60 rounded-full border-[1.5px] border-edge bg-white px-4 py-2 text-[0.9375rem] placeholder:text-soft @max-compact:w-full"
        />
      </div>

      <div ref={frame} className="relative mt-6" onPointerMove={showTip} onPointerLeave={() => setTip(null)}>
        <table className="importers">
          <caption className="sr-only">
            Bulan impor setiap perusahaan, {monthLong(months[0])} sampai {monthLong(months.at(-1) ?? months[0])}
          </caption>
          <thead>
            <tr className="counts">
              <th scope="row">Importir per bulan</th>
              <td className="blank @max-table:hidden" />
              {counts.map((count, i) => (
                <td key={months[i]} className="month">
                  {count}
                  <span className="bar" style={{ height: `${(count / highest) * BAR_MAX_PX}px` }} />
                </td>
              ))}
              <td className="blank" />
              <td className="blank @max-table:hidden" />
            </tr>
            <tr className="scale">
              <th scope="col">Perusahaan</th>
              <th scope="col" className="@max-table:hidden">
                Lokasi
              </th>
              {months.map((month, i) => (
                <MonthHeader key={month} month={month} index={i} />
              ))}
              <th scope="col" className="total">
                Bulan
              </th>
              <th scope="col" className="@max-table:hidden">
                Bukti
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((importer) => (
              <ImporterRow key={importer.id} importer={importer} months={months} canAsk={canAsk} />
            ))}
          </tbody>
        </table>

        {tip && (
          <p
            aria-hidden
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-midnight px-3 py-2 text-sm whitespace-nowrap text-kertas"
            style={{ left: tip.x, top: tip.y - 4 }}
          >
            <strong className="block font-bold">{tip.recorded ? "Mengimpor" : "Tidak ada catatan"}</strong>
            {monthLong(tip.month)}
          </p>
        )}
      </div>

      {matches.length === 0 && (
        <p className="mt-4">
          Tidak ada perusahaan yang cocok.{" "}
          <button
            type="button"
            className="font-bold underline underline-offset-3"
            onClick={() => {
              setQuery("");
              setOnlyRegular(false);
            }}
          >
            Hapus penyaring
          </button>
        </p>
      )}
      {matches.length > FIRST_ROWS && (
        <button
          type="button"
          className={`mt-5 ${buttonClass}`}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? `Tampilkan ${FIRST_ROWS} teratas saja` : `Tampilkan semua ${formatNumber(matches.length)} perusahaan`}
        </button>
      )}
    </>
  );
}

function FilterOption(props: { checked: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <label className="flex-1 cursor-pointer rounded-full border-[1.5px] border-transparent px-4 py-1 text-center text-[0.9375rem] font-semibold whitespace-nowrap text-soft has-checked:border-midnight has-checked:bg-white has-checked:text-midnight has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
      <input type="radio" name="importir" className="sr-only" checked={props.checked} onChange={props.onSelect} />
      {props.children}
    </label>
  );
}

function MonthHeader({ month, index }: { month: number; index: number }) {
  const { year, month: number } = splitMonth(month);
  // Tahun ditulis di Januari dan di kolom pertama, kecuali kalau keduanya terlalu berdekatan.
  const toJanuary = (13 - number) % 12;
  const showYear = toJanuary === 0 || (index === 0 && toJanuary >= 2);
  const short = monthShort(month);
  return (
    <th scope="col" className="month">
      <span className="sr-only">{monthLong(month)}</span>
      <span aria-hidden className="@max-compact:hidden">
        {short}
      </span>
      <span aria-hidden className="@compact:hidden">
        {short[0]}
      </span>
      {showYear && (
        <span aria-hidden className={`year ${toJanuary === 2 ? "@max-compact:hidden" : ""}`}>
          {year}
        </span>
      )}
    </th>
  );
}

function ImporterRow({ importer, months, canAsk }: { importer: Importer; months: number[]; canAsk: boolean }) {
  return (
    <tr>
      <th scope="row" className="pr-3">
        <span className="mr-2 font-bold">{importer.name}</span>
        {importer.regular && (
          <span className="inline-block rounded-full bg-coral-soft px-2.5 py-0.5 text-xs font-bold">Rutin</span>
        )}
        <span className="mt-0.5 block text-soft @table:hidden">
          <Location importer={importer} /> <EvidenceLink importer={importer} />{" "}
          {canAsk && <AskButton importer={importer} />}
        </span>
      </th>
      <td className="pr-3 whitespace-nowrap text-soft @max-table:hidden">
        <Location importer={importer} />
      </td>
      {months.map((month, i) => {
        const recorded = importer.months.includes(month);
        return (
          <td
            key={month}
            className={`month ${recorded && importer.months.includes(months[i + 1]) ? "joined" : ""}`}
            data-month={month}
            data-recorded={recorded}
          >
            <span className={recorded ? "mark" : "none"} />
            <span className="sr-only">{recorded ? "mengimpor" : "tidak ada"}</span>
            <span aria-hidden className="letter">
              {monthShort(month)[0]}
            </span>
          </td>
        );
      })}
      <td className="total">{importer.months.length}</td>
      <td className="whitespace-nowrap @max-table:hidden">
        <EvidenceLink importer={importer} /> {canAsk && <AskButton importer={importer} />}
      </td>
    </tr>
  );
}

function AskButton({ importer: { name, town } }: { importer: Importer }) {
  const { send, busy } = useChatSession();
  return (
    <button
      type="button"
      disabled={busy}
      className="ml-2 font-semibold text-midnight underline decoration-edge decoration-[1.5px] underline-offset-3 hover:decoration-current disabled:cursor-default disabled:text-soft"
      onClick={() => send(`Cari tahu tentang ${name}${town ? ` di ${town}` : ""}: bidang usahanya apa dan apa situs webnya?`)}
    >
      Tanya AI<span className="sr-only"> tentang {name}</span>
    </button>
  );
}

function Location({ importer: { town, postcode } }: { importer: Importer }) {
  if (!town && !postcode) return "Alamat tidak dicantumkan";
  return (
    <>
      {town}
      {town && postcode && ", "}
      <span className="whitespace-nowrap">{postcode}</span>
    </>
  );
}

function EvidenceLink({ importer }: { importer: Importer }) {
  return (
    <a className="font-semibold text-midnight" href={importer.evidenceUrl} target="_blank" rel="noreferrer">
      HMRC<span className="sr-only"> untuk {importer.name}, buka di tab baru</span>
    </a>
  );
}
