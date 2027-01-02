import { Icon } from "../icons";
import { openCompany, REASONS, tally, type Review, type ReviewItem } from "./review";

// Jalur titik dari pedoman merek hal. 17: satu titik per perusahaan, dan selalu berakhir di coral.

function statusText({ reviewStatus, reviewReason, riskLevel }: ReviewItem): string {
  if (reviewStatus === "approved") return "Disetujui";
  if (reviewStatus === "rejected") return `Ditolak: ${REASONS[reviewReason!].toLowerCase()}`;
  return riskLevel === "blocked" ? "Ditahan, perlu keputusan" : "Belum diperiksa";
}

const DOT: Record<ReviewItem["reviewStatus"], string> = {
  approved: "bg-midnight text-kertas",
  rejected: "border-2 border-midnight bg-white text-midnight",
  pending: "border-2 border-edge bg-white",
};

const line =
  "pointer-events-none absolute top-1/2 left-1/2 z-1 h-[3px] w-full -translate-y-1/2 @table:top-7 @table:left-6 @table:h-full @table:w-[3px] @table:-translate-x-1/2 @table:translate-y-0";
const stop =
  "flex w-full items-center justify-center gap-3 rounded-card py-2 text-left transition-colors hover:bg-kertas aria-[current=step]:bg-kertas @table:min-h-14 @table:items-start @table:justify-start @table:px-3";
const dot =
  "relative z-2 grid shrink-0 place-items-center rounded-full outline-offset-2 outline-midnight in-aria-[current=step]:outline-3";

/** Menurun di layar lebar, mendatar di HP. Setiap titik membuka perusahaannya. */
export function ReviewPath({ review, opened }: { review: Review; opened: string | null }) {
  const { pending } = tally(review);
  const published = review.run.status !== "review";
  return (
    <nav aria-label="Perusahaan di riset ini" className="@table:sticky @table:top-8 @table:self-start">
      <ol className="flex @table:block">
        {review.items.map((item) => (
          <li key={item.companyId} className="relative min-w-0 flex-1">
            <span aria-hidden className={`${line} ${item.reviewStatus === "pending" ? "bg-pasir" : "bg-midnight"}`} />
            <button
              type="button"
              aria-current={opened === item.companyId ? "step" : undefined}
              onClick={() => openCompany(item.companyId)}
              className={stop}
            >
              <span aria-hidden className={`${dot} size-6 @table:mt-2 ${DOT[item.reviewStatus]}`}>
                {item.reviewStatus !== "pending" && (
                  <Icon name={item.reviewStatus === "approved" ? "check" : "close"} className="size-4" />
                )}
              </span>
              <span className="min-w-0 @max-table:sr-only">
                <span className="block leading-snug font-bold text-midnight">{item.name}</span>
                <span className="block text-sm leading-snug"> {statusText(item)}</span>
              </span>
            </button>
          </li>
        ))}
        <li className="min-w-0 flex-1">
          <button
            type="button"
            aria-current={opened === null ? "step" : undefined}
            onClick={() => openCompany(null)}
            className={stop}
          >
            <span aria-hidden className={`${dot} size-7 bg-coral text-ink @table:-mx-0.5 @table:mt-1.5`}>
              {published && <Icon name="check" className="size-4.5" />}
            </span>
            <span className="min-w-0 @max-table:sr-only">
              <span className="block leading-snug font-bold text-midnight">{published ? "Terbit" : "Terbitkan"}</span>
              <span className="block text-sm leading-snug">
                {" "}
                {published ? "Sudah dibaca eksportir" : pending > 0 ? `${pending} lagi` : "Siap"}
              </span>
            </span>
          </button>
        </li>
      </ol>
    </nav>
  );
}

/** Jalur yang sama tanpa tombol, sebagai ringkasan. Angkanya selalu ditulis di dekatnya. */
export function ReviewTrail({ review }: { review: Review }) {
  return (
    <span aria-hidden className="flex items-center">
      {review.items.map(({ companyId, reviewStatus }) => (
        <span key={companyId} className="relative flex-1">
          <span
            className={`absolute top-1/2 left-2 h-[3px] w-full -translate-y-1/2 ${reviewStatus === "pending" ? "bg-edge/40" : "bg-midnight"}`}
          />
          <span className={`relative block size-5 rounded-full ${DOT[reviewStatus]}`} />
        </span>
      ))}
      <span className="relative size-9 shrink-0 rounded-full bg-coral" />
    </span>
  );
}
