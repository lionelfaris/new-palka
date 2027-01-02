"use client";

import Link from "next/link";
import { h1Class, mainButtonClass } from "../classes";
import { costOf, DAYS, pauseReason, useLimits } from "./costs";
import { FAILURES, SERVICES, servicesText, STATUS_TEXT } from "./health";
import { usd } from "./labels";
import { sameOwner, useRemovals } from "./removals";
import { openRun, tally, useReview } from "./review";
import { ReviewTrail } from "./review-path";
import { useUsers } from "./users";
import { dueText, isReadyToPublish, waitingWork, type Work } from "./work";

export function OverviewScreen() {
  const { runs } = useReview();
  const [first, ...rest] = waitingWork(runs, useRemovals());

  return (
    <>
      <h1 className={h1Class}>{first ? `${rest.length + 1} hal menunggu Anda` : "Tidak ada yang menunggu Anda"}</h1>
      {first ? (
        <div className="mt-7 grid gap-x-12 gap-y-4 @table:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <Urgent work={first} />
          <ul className="@table:self-center">
            {rest.map((work) => (
              <Waiting key={work.id} work={work} />
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-3 max-w-[40rem] text-lg">
          Riset yang selesai dan permintaan hapus yang baru akan muncul di sini, mulai dari tenggat terdekat.
        </p>
      )}
      <Health />
    </>
  );
}

// ---------- Yang menunggu ----------
function describe(work: Work) {
  if (work.kind === "removal") {
    const { senderDomain, domain } = work.request;
    return {
      title: `${work.title} minta dihapus`,
      state: sameOwner(senderDomain, domain)
        ? "Domain pengirimnya sama dengan situsnya"
        : "Domain pengirimnya lain dari situsnya",
      action: "Periksa permintaan",
      href: "/admin/hapus",
    };
  }
  const total = work.review.items.length;
  const checked = total - tally(work.review).pending;
  return {
    title: `Kurasi ${work.title}`,
    state: checked === 0 ? `${total} perusahaan belum diperiksa` : `${checked} dari ${total} perusahaan sudah diperiksa`,
    action: isReadyToPublish(work.review) ? "Terbitkan hasilnya" : checked === 0 ? "Mulai kurasi" : "Lanjutkan kurasi",
    href: "/admin/kurasi",
  };
}

const openWork = (work: Work) => work.kind === "review" && openRun(work.id);

/** Satu yang tenggatnya paling dekat, dengan jalurnya sendiri. */
function Urgent({ work }: { work: Work }) {
  const { title, state, action, href } = describe(work);
  return (
    <section className="rounded-panel bg-kertas p-6 sm:p-9">
      <p className="font-bold">{dueText(work.dueIn)}</p>
      <h2 className="mt-1.5 text-[clamp(1.625rem,1.2rem+1.7vw,2.5rem)] leading-[1.08] font-extrabold text-midnight">
        {title}
      </h2>
      {work.kind === "review" && (
        <div className="mt-8">
          <ReviewTrail review={work.review} />
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <p>{state}.</p>
        <Link href={href} onClick={() => openWork(work)} className={`${mainButtonClass} no-underline`}>
          {action}
        </Link>
      </div>
    </section>
  );
}

function Waiting({ work }: { work: Work }) {
  const { title, state, href } = describe(work);
  return (
    <li className="relative border-b border-pasir py-4 transition-colors last:border-b-0 hover:bg-kertas @table:-mx-4 @table:px-4">
      <h2 className="text-lg leading-snug font-bold tracking-normal text-midnight">
        {/* Tautannya menutupi seluruh baris */}
        <Link
          href={href}
          onClick={() => openWork(work)}
          className="no-underline after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-focus"
        >
          {title}
        </Link>
      </h2>
      <p className="text-[0.9375rem]">
        <span className="font-semibold">{dueText(work.dueIn)}.</span> {state}.
      </p>
    </li>
  );
}

// ---------- Kondisi web ----------
/** Keadaan web dalam satu kalimat, lalu rinciannya. */
function Health() {
  const { daily, perUser } = useLimits();
  const users = useUsers();
  const today = DAYS[DAYS.length - 1];
  const active = users.filter(({ runsToday }) => runsToday > 0).length;
  // Hanya jeda untuk semua orang yang disebut, jadi kuota perorangan tidak ikut dihitung.
  const paused = pauseReason({ daily, perUser }, null);

  return (
    <section
      aria-labelledby="kondisi-web"
      className="on-midnight mt-12 rounded-panel bg-midnight p-6 text-kertas sm:p-9 @table:p-11"
    >
      <h2 id="kondisi-web" className="sr-only">
        Kondisi web
      </h2>
      <div className="grid items-end gap-x-14 gap-y-9 @table:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <p className="text-[clamp(1.5rem,1.15rem+1.5vw,2.25rem)] leading-[1.28] font-bold text-balance">
          Hari ini <Link href="/admin/pengguna">{active} eksportir</Link> menjalankan {today.runs} riset. Biayanya{" "}
          <Link href="/admin/biaya">{usd(costOf(today))}</Link> dari batas {usd(daily)}
          {paused && ", jadi riset baru dijeda sampai besok"}. {servicesText(SERVICES)}
        </p>
        <Spending />
      </div>

      <div className="mt-10 grid gap-x-14 gap-y-9 border-t border-midnight-soft pt-8 @table:grid-cols-2">
        <section>
          <h3 className="text-lg font-extrabold">Layanan</h3>
          <dl className="mt-3 space-y-3.5">
            {SERVICES.map(({ name, status, effect }) => (
              <div key={name}>
                <dt className="font-bold">
                  {name}{" "}
                  <span className={status === "ok" ? "font-medium" : "rounded-full bg-coral-soft px-2.5 py-0.5 text-sm text-ink"}>
                    {STATUS_TEXT[status]}
                  </span>
                </dt>
                <dd className="text-[0.9375rem]">{effect}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3 className="text-lg font-extrabold">Error 24 jam terakhir</h3>
          <ul className="mt-3 space-y-3.5">
            {FAILURES.map(({ what, times, last, after, code }) => (
              <li key={what}>
                <p className="font-bold">
                  {what} {times > 1 && `${times} kali`}
                </p>
                <p className="text-[0.9375rem]">
                  Terakhir {last}. {after}
                  {code && (
                    <>
                      {" "}
                      Kodenya <code className="font-mono">{code}</code>.
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

const highest = Math.max(...DAYS.map(costOf));

/** Empat belas hari sekilas. Rinciannya di layar Biaya. */
const Spending = () => (
  <figure>
    <div aria-hidden className="flex h-28 items-end gap-1.5 border-b-[1.5px] border-edge">
      {DAYS.map((day, i) => (
        <span
          key={i}
          style={{ height: `${(costOf(day) / highest) * 100}%` }}
          className={`min-h-0.5 flex-1 rounded-t-[3px] ${i === DAYS.length - 1 ? "bg-kertas" : "bg-edge"}`}
        />
      ))}
    </div>
    <figcaption className="mt-2 text-sm">Biaya 14 hari terakhir. Tertinggi {usd(highest)} sehari.</figcaption>
  </figure>
);
