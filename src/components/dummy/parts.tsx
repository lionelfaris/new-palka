import { useId } from "react";
import { monthLong, monthShort } from "@/lib/format";
import { MONTHS, type Prospect } from "./data";
import { RISK_SHORT, riskText } from "./labels";
import { STATUSES } from "./store";

// ---------- Status ----------
const TONE = ["bg-coral-soft text-ink", "bg-pasir text-ink", "bg-coral text-ink", "bg-midnight text-kertas"];
const pill = "rounded-full px-3 py-1 text-sm leading-5 font-bold whitespace-nowrap";

export const StatusPill = ({ status }: { status: number }) => (
  <span className={`inline-block ${pill} ${TONE[status]}`}>{STATUSES[status]}</span>
);

/** Jalur titik dari pedoman merek hal. 17: urutan langkah menuju buyer. Satu klik memindahkan statusnya. */
export function StatusTrack(props: { name: string; status: number; onChange: (status: number) => void }) {
  const group = useId();
  return (
    <fieldset className="grid min-w-0 grid-cols-4">
      <legend className="sr-only">Status {props.name}</legend>
      {STATUSES.map((label, i) => {
        const current = i === props.status;
        const passed = i < props.status;
        return (
          <label
            key={label}
            className="group relative grid cursor-pointer grid-cols-[minmax(0,1fr)] justify-items-center rounded-card has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-focus"
          >
            <input
              type="radio"
              name={group}
              checked={current}
              onChange={() => props.onChange(i)}
              className="sr-only"
            />
            <span className="relative grid h-10 w-full grid-cols-[minmax(0,1fr)] place-items-center">
              {passed && (
                <span aria-hidden className="absolute top-1/2 left-1/2 h-[3px] w-full -translate-y-1/2 bg-midnight" />
              )}
              {!current && (
                <span
                  aria-hidden
                  className={`absolute size-3.5 rounded-full @table:group-hover:opacity-0 ${passed ? "bg-midnight" : "border-2 border-edge bg-white"}`}
                />
              )}
              <span
                className={
                  current
                    ? `relative max-sm:px-2.5 ${pill} ${TONE[i]}`
                    : `relative border-[1.5px] border-midnight bg-white text-midnight opacity-0 @table:group-hover:opacity-100 ${pill}`
                }
              >
                {label}
              </span>
            </span>
            {/* Di layar lebar namanya ada di kepala kolom */}
            <span aria-hidden className={`-mt-1 text-xs text-soft @table:hidden ${current ? "invisible" : ""}`}>
              {label}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

// ---------- Bukti ----------
/** Dua belas bulan, satu titik per bulan tercatat. Bulan yang berurutan tersambung. */
export function MonthTrack({ months }: { months: string }) {
  const recorded = MONTHS.filter((_, i) => months[i] === "1");
  return (
    <div>
      <p className="sr-only">
        {recorded.length > 0
          ? `Tercatat mengimpor di ${recorded.map(monthLong).join(", ")}.`
          : `Tidak tercatat mengimpor dari ${monthLong(MONTHS[0])} sampai ${monthLong(MONTHS[11])}.`}
      </p>
      <div aria-hidden className="grid grid-cols-12 text-center">
        {MONTHS.map((month, i) => (
          <span key={month} className="relative">
            {months[i] === "1" && months[i + 1] === "1" && (
              <span className="absolute top-[0.4375rem] left-1/2 h-[3px] w-full bg-midnight" />
            )}
            <span className="grid h-[1.0625rem] place-items-center">
              <span
                className={`relative rounded-full ${months[i] === "1" ? "size-[0.8125rem] bg-midnight" : "size-1 bg-edge"}`}
              />
            </span>
            <span className="mt-1 block font-mono text-xs text-soft">
              <span className="@max-compact:hidden">{monthShort(month)}</span>
              <span className="@compact:hidden">{monthShort(month)[0]}</span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- Risiko ----------
const RISK_SHAPES: Record<Prospect["riskLevel"], React.ReactNode> = {
  low: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="m6.9 10.2 2.2 2.2 4-4.4" />
    </>
  ),
  medium: <path d="M10 3 2.8 16h14.4zM10 8.2v3.4m0 2.3v.1" />,
  high: (
    <>
      <path fill="currentColor" d="M10 3 2.8 16h14.4z" />
      <path stroke="white" d="M10 8v3.4m0 2.3v.1" />
    </>
  ),
  unknown: (
    <>
      <circle cx="10" cy="10" r="7.5" strokeDasharray="2.6 2.6" />
      <path d="M8 8.1a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.3m0 2.3v.1" />
    </>
  ),
  blocked: <path d="M4.7 4.7 15.3 15.3M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z" />,
};

/** Risiko selalu punya bentuk dan kata sendiri, tidak pernah digabung dengan skor kecocokan. */
export function Risk({ prospect, full = false }: { prospect: Prospect; full?: boolean }) {
  const { riskLevel } = prospect;
  return (
    <span className={`inline-flex items-start gap-1.5 ${riskLevel === "high" ? "font-bold text-danger" : ""}`}>
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-[0.1em] size-[1.25em] shrink-0"
      >
        {RISK_SHAPES[riskLevel]}
      </svg>
      {full ? riskText(prospect) : RISK_SHORT[riskLevel]}
    </span>
  );
}

// ---------- Kartu prospek ----------
/** Dari pedoman merek hal. 17. Nama orangnya sengaja tidak ada. */
export function Buyer({ prospect }: { prospect: Prospect }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className="size-11 shrink-0 rounded-full bg-pasir" />
      <div className="min-w-0">
        <p className="leading-tight font-bold text-midnight">[Nama buyer]</p>
        <p className="mt-0.5 font-mono text-xs text-soft uppercase">{prospect.buyer} · contoh</p>
      </div>
    </div>
  );
}
