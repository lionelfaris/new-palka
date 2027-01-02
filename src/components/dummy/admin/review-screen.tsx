"use client";

import { useEffect, useId, useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { chipClass, h1Class, mainButtonClass, textButtonClass } from "../classes";
import { countryName } from "../data";
import { thenFocus } from "../focus";
import { fitLabel, ROLE_LABEL } from "../labels";
import { Risk } from "../parts";
import { Reasons, RiskChecks, Score, sectionClass } from "../prospect-sections";
import { notify } from "../store";
import {
  approve,
  canApprove,
  openCompany,
  openedRun,
  openRun,
  publish,
  REASONS,
  reject,
  rejectedByValidator,
  rejectionsOf,
  tally,
  undo,
  useReview,
  type Reason,
  type Rejection,
  type Review,
  type ReviewItem,
} from "./review";
import { ReviewPath } from "./review-path";
import { dueText, reviewTitle } from "./work";

const REASON_LIST = Object.entries(REASONS) as [Reason, string][];
const h2Class = "scroll-mt-6 text-[clamp(1.625rem,1.3rem+1.2vw,2.25rem)] leading-[1.1] font-extrabold text-midnight outline-none";

export function ReviewScreen() {
  const state = useReview();
  const review = openedRun(state);
  const item = review.items.find(({ companyId }) => companyId === state.companyId);
  const { pending } = tally(review);
  const waiting = review.run.status === "review";

  // Fokusnya selalu di judul perusahaan yang dibuka, jadi tombol S dan T langsung bisa dipakai.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(state.companyId);
  useEffect(() => {
    const moved = shown.current !== state.companyId;
    shown.current = state.companyId;
    // Kecuali saat risetnya diganti lewat pilihan di atas: panahnya masih dipakai di sana.
    if (!heading.current || document.activeElement instanceof HTMLInputElement) return;
    if (moved && heading.current.getBoundingClientRect().top < 0) heading.current.scrollIntoView();
    heading.current.focus({ preventScroll: true });
  }, [state.companyId]);

  return (
    <>
      <h1 className={h1Class}>Kurasi {reviewTitle(review)}</h1>
      <p className="mt-2">
        {!waiting
          ? "Sudah terbit, jadi keputusannya tidak bisa diubah lagi."
          : pending > 0
            ? `${pending} dari ${review.items.length} perusahaan belum diperiksa. Eksportir menunggu hasilnya: ${dueText(review.dueIn).toLowerCase()}.`
            : "Semua sudah diperiksa. Tinggal diterbitkan."}
      </p>
      <RunPicker runs={state.runs} opened={review} />

      <div className="mt-8 grid gap-x-12 gap-y-7 @table:grid-cols-[17.5rem_minmax(0,1fr)]">
        <ReviewPath review={review} opened={state.companyId} />
        {item ? (
          <Company key={item.companyId} review={review} item={item} last={state.last} heading={heading} />
        ) : (
          <PublishStep review={review} runs={state.runs} last={state.last} heading={heading} />
        )}
      </div>
    </>
  );
}

function RunPicker({ runs, opened }: { runs: readonly Review[]; opened: Review }) {
  const group = useId();
  return (
    <fieldset className="mt-5 flex flex-wrap gap-2">
      <legend className="sr-only">Riset yang dibuka</legend>
      {runs.map((review) => (
        <label key={review.run.id} className={chipClass}>
          <input
            type="radio"
            name={group}
            checked={review === opened}
            onChange={() => openRun(review.run.id)}
            className="sr-only"
          />
          {review.productName}, {countryName(review.run.country)}
        </label>
      ))}
    </fieldset>
  );
}

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

// ---------- Satu perusahaan ----------
function Company(props: { review: Review; item: ReviewItem; last: string | null; heading: HeadingRef }) {
  const { review, item, last, heading } = props;
  const [step, setStep] = useState<"decide" | "reasons" | "note">("decide");
  const rejectButton = useRef<HTMLButtonElement>(null);
  const open = review.run.status === "review";
  const dropped = rejectionsOf(review, item).filter(({ action }) => action !== "company_held");
  const index = review.items.indexOf(item);

  function decideYes() {
    if (!open || !canApprove(item) || item.reviewStatus === "approved") return;
    approve(item.companyId);
    notify(`${item.name} disetujui.`);
  }
  function decideNo(reason: Reason, note?: string) {
    reject(item.companyId, reason, note);
    notify(`${item.name} ditolak: ${REASONS[reason].toLowerCase()}.`);
  }

  const pick = (reason: Reason) => (reason === "other" ? setStep("note") : decideNo(reason));
  const cancel = () => thenFocus(() => setStep("decide"), rejectButton);

  // Tombol huruf hanya berlaku selama fokusnya ada di bagian ini (WCAG 2.1.4).
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const reason = step === "reasons" ? REASON_LIST[Number(key) - 1]?.[0] : undefined;
    if (reason) pick(reason);
    else if (key === "escape" && step !== "decide") cancel();
    else if (key === "s" && step === "decide") decideYes();
    else if (key === "t" && step === "decide" && open) setStep("reasons");
    else if (key === "u" && step === "decide" && last) undo();
    else if (key === "arrowright") openCompany(review.items[index + 1]?.companyId ?? null);
    else if (key === "arrowleft" && index > 0) openCompany(review.items[index - 1].companyId);
    else return;
    event.preventDefault();
  }

  return (
    <article aria-labelledby={`kurasi-${item.companyId}`} onKeyDown={onKeyDown} className="@container min-w-0">
      <h2 ref={heading} id={`kurasi-${item.companyId}`} tabIndex={-1} className={h2Class}>
        {item.name}
      </h2>
      <p className="mt-2">
        {item.city}, {countryName(item.country)}. {ROLE_LABEL[item.role]}.
      </p>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <span className="font-bold text-midnight">
          <span className="sr-only">Skor kecocokan </span>
          <span className="font-mono text-xl font-medium">{item.matchScore}</span> {fitLabel(item.matchScore)}
        </span>
        {item.riskLevel !== "blocked" && (
          <span className="text-[0.9375rem]">
            <Risk prospect={item} full />
          </span>
        )}
      </p>

      {item.riskLevel === "blocked" && (
        <Notice title="Namanya persis sama dengan satu nama di daftar sanksi">
          Perusahaan ini tidak pernah tampil ke eksportir, dan hanya bisa ditolak. Cocokkan dulu alamat dan nomor
          registrinya, lalu catat alasannya.
        </Notice>
      )}
      {item.possibleDuplicate && (
        <Notice title={`Mungkin sama dengan ${item.possibleDuplicate.name}`}>
          Namanya mirip dan sudah ada dari riset lain, tetapi kode posnya berbeda. Kalau memang sama, tolak sebagai
          perusahaan ganda.
        </Notice>
      )}

      <div className="mt-8 space-y-9">
        <Reasons prospect={item} level="h3" title="Bukti yang lolos" />
        {dropped.length > 0 && (
          <section>
            <h3 className={sectionClass}>Dibuang validator</h3>
            <ul className="mt-3 divide-y divide-pasir border-y border-pasir">
              {dropped.map((rejection) => (
                <Dropped key={rejection.rule} rejection={rejection} />
              ))}
            </ul>
          </section>
        )}
        <details className="group border-y border-pasir py-4">
          <summary className={`cursor-pointer ${sectionClass}`}>Rincian skor dan risiko</summary>
          <div className="grid gap-x-12 gap-y-9 pt-6 pb-3 @compact:grid-cols-2">
            <Score prospect={item} level="h3" />
            <div className="@container">
              <RiskChecks prospect={item} level="h3" />
            </div>
          </div>
        </details>
      </div>

      {open && (
        <div className="bottom-0 z-3 mt-8 border-t border-pasir bg-white py-4 tall:sticky">
          {step === "decide" && (
            <Decision
              item={item}
              last={last}
              rejectButton={rejectButton}
              onApprove={decideYes}
              onReject={() => setStep("reasons")}
            />
          )}
          {step === "reasons" && <PickReason onPick={pick} onCancel={cancel} />}
          {step === "note" && <WriteReason onReject={(note) => decideNo("other", note)} onCancel={cancel} />}
        </div>
      )}
    </article>
  );
}

const Notice = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-6 rounded-card bg-coral-soft px-5 py-4">
    <p className="font-bold text-midnight">{title}</p>
    <p className="mt-1">{children}</p>
  </div>
);

const ACTION: Record<Rejection["action"], string> = {
  evidence_dropped: "Kutipan ini tidak dipakai.",
  email_dropped: "Email ini tidak disimpan. Yang dipakai tautan halaman kontaknya.",
  company_rejected: "Perusahaannya ditolak.",
  company_held: "Perusahaannya ditahan.",
};

/** Hasil pemeriksaan yang gagal: apa yang diminta aturannya, dan apa yang ditemukan. */
function Dropped({ rejection }: { rejection: Rejection }) {
  const { rule, expected, found, quote, action } = rejection;
  return (
    <li className="py-4">
      {quote && (
        <blockquote lang="en" className="mb-2 text-soft line-through decoration-edge">
          “{quote}”
        </blockquote>
      )}
      <p>
        <span className="font-bold text-midnight">{found}.</span> Yang diminta aturan {rule}: {expected.toLowerCase()}.{" "}
        {ACTION[action]}
      </p>
    </li>
  );
}

// ---------- Keputusan ----------
const Key = ({ children }: { children: string }) => (
  <kbd aria-hidden className="ml-2.5 rounded-md border border-current/45 px-1.5 font-mono text-xs leading-5 pointer-coarse:hidden">
    {children}
  </kbd>
);

function Decision(props: {
  item: ReviewItem;
  last: string | null;
  rejectButton: React.RefObject<HTMLButtonElement | null>;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { item, last, rejectButton, onApprove, onReject } = props;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {canApprove(item) && item.reviewStatus !== "approved" && (
        <button type="button" aria-keyshortcuts="S" onClick={onApprove} className={mainButtonClass}>
          Setujui
          <Key>S</Key>
        </button>
      )}
      <button
        ref={rejectButton}
        type="button"
        aria-keyshortcuts="T"
        onClick={onReject}
        className={`${buttonClass} py-2.5`}
      >
        {item.reviewStatus === "rejected" ? "Ganti alasan" : "Tolak"}
        <Key>T</Key>
      </button>
      <Undo last={last} />
    </div>
  );
}

function Undo({ last }: { last: string | null }) {
  const { runs } = useReview();
  const item = runs.flatMap(({ items }) => items).find(({ companyId }) => companyId === last);
  if (!item) return null;
  return (
    <p className="text-[0.9375rem]">
      {item.name} {item.reviewStatus === "approved" ? "disetujui" : "ditolak"}.{" "}
      <button type="button" aria-keyshortcuts="U" onClick={undo} className={textButtonClass}>
        Urungkan
      </button>
    </p>
  );
}

const focusFirst = (node: HTMLElement | null) => node?.focus();

function PickReason(props: { onPick: (reason: Reason) => void; onCancel: () => void }) {
  return (
    <fieldset>
      <legend className="font-bold text-midnight">Kenapa ditolak?</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {REASON_LIST.map(([reason, label], i) => (
          <button
            key={reason}
            ref={i === 0 ? focusFirst : undefined}
            type="button"
            aria-keyshortcuts={String(i + 1)}
            onClick={() => props.onPick(reason)}
            className={buttonClass}
          >
            {label}
            <Key>{String(i + 1)}</Key>
          </button>
        ))}
        <button type="button" onClick={props.onCancel} className={`${textButtonClass} px-3 text-[0.9375rem]`}>
          Batal
        </button>
      </div>
    </fieldset>
  );
}

function WriteReason(props: { onReject: (note?: string) => void; onCancel: () => void }) {
  const id = useId();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        props.onReject(String(new FormData(event.currentTarget).get("alasan")).trim() || undefined);
      }}
    >
      <label htmlFor={id} className="font-bold text-midnight">
        Alasan lain <span className="font-medium text-ink">(boleh dikosongkan)</span>
      </label>
      <div className="mt-2 flex flex-wrap gap-3">
        <input
          ref={focusFirst}
          id={id}
          name="alasan"
          autoComplete="off"
          maxLength={500}
          onKeyDown={(event) => event.key === "Escape" && props.onCancel()}
          className="min-w-0 flex-[1_1_16rem] rounded-full border-[1.5px] border-edge px-4 py-2"
        />
        <button type="submit" className={mainButtonClass}>
          Tolak
        </button>
        <button type="button" onClick={props.onCancel} className={buttonClass}>
          Batal
        </button>
      </div>
    </form>
  );
}

// ---------- Terbitkan ----------
function PublishStep(props: {
  review: Review;
  runs: readonly Review[];
  last: string | null;
  heading: HeadingRef;
}) {
  const { review, runs, last, heading } = props;
  const { approved, rejected, pending } = tally(review);
  const published = review.run.status !== "review";
  const next = runs.find(({ run }) => run.status === "review" && run.id !== review.run.id);
  const gone = rejectedByValidator(review);
  const first = review.items.find(({ reviewStatus }) => reviewStatus === "pending");

  return (
    <section className="min-w-0">
      <h2 ref={heading} tabIndex={-1} className={h2Class}>
        {published
          ? "Sudah terbit"
          : pending > 0
            ? `${pending} perusahaan lagi sebelum bisa terbit`
            : approved > 0
              ? `${approved} perusahaan siap terbit`
              : "Tidak ada perusahaan yang disetujui"}
      </h2>
      <div className="mt-3 max-w-[40rem] space-y-3">
        {published ? (
          <p>
            {approved > 0
              ? `Eksportir sudah bisa membaca ${approved} perusahaan beserta buktinya.`
              : `Eksportir melihat pesan bahwa belum ada perusahaan dengan bukti cukup di ${countryName(review.run.country)}.`}
          </p>
        ) : pending > 0 ? (
          <p>Hasilnya terbit sekaligus, jadi setiap perusahaan perlu disetujui atau ditolak dulu.</p>
        ) : (
          <p>
            {approved} disetujui dan {rejected} ditolak. Setelah terbit, keputusannya tidak bisa diubah lagi.
          </p>
        )}
        {review.incomplete && (
          <p>
            Riset ini tidak lengkap karena {review.incomplete}. {published ? "Eksportirnya" : "Eksportirnya akan"}{" "}
            diberi tahu.
          </p>
        )}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        {published ? (
          next && (
            <button type="button" onClick={() => openRun(next.run.id)} className={mainButtonClass}>
              Lanjut ke {reviewTitle(next)}
            </button>
          )
        ) : first ? (
          <button type="button" onClick={() => openCompany(first.companyId)} className={mainButtonClass}>
            Lanjutkan memeriksa
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              publish(review.run.id);
              notify(`Kurasi ${reviewTitle(review)} terbit.`);
              heading.current?.focus();
            }}
            className={mainButtonClass}
          >
            {approved > 0 ? `Terbitkan ${approved} perusahaan` : "Terbitkan tanpa hasil"}
          </button>
        )}
        {!published && <Undo last={last} />}
      </div>

      {gone.length > 0 && (
        <div className="mt-12">
          <h3 className={sectionClass}>{gone.length} perusahaan sudah ditolak validator</h3>
          <p className="mt-1">Tidak perlu diperiksa lagi. Alasannya dicatat di sini.</p>
          <ul className="mt-3 divide-y divide-pasir border-y border-pasir">
            {gone.map(({ rule, company, expected, found }) => (
              <li key={rule} className="grid gap-x-6 py-3 @compact:grid-cols-[15rem_1fr]">
                <span className="font-bold text-midnight">{company}</span>
                <span>
                  {found}. Yang diminta aturan {rule}: {expected.toLowerCase()}.
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
