import type { Prospect } from "./data";
import { CHECK_LABEL, EVIDENCE_LABEL, fitLabel, SCORE_PARTS } from "./labels";
import { MonthTrack, Risk } from "./parts";

// Bukti, skor, dan risiko satu perusahaan. Dibaca eksportir di panel bukti, dan admin saat kurasi.

export const sectionClass = "text-lg font-extrabold text-midnight";

type Props = { prospect: Prospect; /** Tingkat judulnya, menurut judul di atasnya. */ level?: "h2" | "h3" };

export function Reasons({ prospect, level: Heading = "h2", title }: Props & { title: string }) {
  return (
    <section>
      <Heading className={sectionClass}>{title}</Heading>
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
            <p className="mt-2 text-sm text-soft">{EVIDENCE_LABEL[item.type]} (contoh), dibaca 28 Desember 2026</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-soft">Di versi jadi, setiap bukti punya tautan ke halaman sumbernya.</p>
    </section>
  );
}

export function Score({ prospect, level: Heading = "h2" }: Props) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <Heading className={sectionClass}>Skor kecocokan</Heading>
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
  );
}

export function RiskChecks({ prospect, level: Heading = "h2" }: Props) {
  return (
    <section>
      <Heading className={sectionClass}>Indikasi risiko</Heading>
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
  );
}
