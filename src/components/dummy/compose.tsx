"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { buttonClass } from "@/components/dashboard/button";
import { h1Class, mainButtonClass } from "./classes";
import { countryName, prospectById } from "./data";
import { Icon } from "./icons";
import { canWriteTo, COUNTRY_NOTICE, draftKey, LANGS, reasonsFor, writeMessage, type Lang } from "./message";
import { Buyer, StatusPill } from "./parts";
import { CONTACTED, editDraft, notify, setStatus, statusOf, useDummy, writeTo } from "./store";

const label = "text-sm font-bold text-midnight";
const chip =
  "cursor-pointer rounded-full border-[1.5px] border-edge px-4 py-2 font-semibold transition-colors hover:bg-kertas has-checked:border-midnight has-checked:bg-midnight has-checked:text-kertas has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

export function ComposeScreen() {
  const { recipient, saved, drafts } = useDummy();
  const prospect = prospectById(recipient);
  const reasons = reasonsFor(prospect);
  const status = statusOf(saved, recipient);

  const [picked, setPicked] = useState(0);
  const [lang, setLang] = useState<Lang>("en");
  const reason = Math.min(picked, reasons.length - 1);
  const key = draftKey(recipient, reason, lang);
  const draft = writeMessage(prospect, reasons[reason], lang);
  const body = drafts[key] ?? draft.body;
  const blanks = [...new Set(body.match(/\[[^\]\n]+\]/g))];

  // Prospek dari hasil pencarian belum tentu sudah disimpan.
  const recipients = status === null ? [recipient, ...saved.map(({ id }) => id)] : saved.map(({ id }) => id);

  const text = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${draft.subject}\n\n${body}`);
      setCopied(key);
      notify("Pesan tersalin.");
    } catch {
      text.current?.select();
      notify("Pesan tidak bisa disalin otomatis. Teksnya sudah dipilih, tekan Ctrl+C.");
    }
  }

  return (
    <>
      <h1 className={h1Class}>
        Pesan untuk satu buyer
      </h1>
      <p className="mt-2 max-w-[42rem]">
        Kairou menulis drafnya dari bukti yang ada. Anda yang memeriksa, lalu mengirimnya dari email Anda sendiri.
      </p>

      <div className="mt-8 grid gap-x-10 gap-y-8 @table:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="space-y-7">
          <div>
            <label htmlFor="penerima" className={label}>
              Untuk
            </label>
            <select
              id="penerima"
              value={recipient}
              onChange={(event) => writeTo(event.target.value)}
              className="select-pill mt-2 w-full rounded-full border-[1.5px] border-edge py-2.5 pl-4 font-semibold"
            >
              {recipients.map((id) => (
                <option key={id} value={id}>
                  {prospectById(id).name}
                </option>
              ))}
            </select>
            <div className="mt-4 rounded-card border border-pasir p-4">
              <Buyer prospect={prospect} />
              <p className="mt-3 text-[0.9375rem]">
                {prospect.city}, {countryName(prospect.country)}
                <span className="block">
                  {prospect.contactEmail ?? (prospect.contactUrl ? "Lewat formulir di situsnya" : "Kontak belum ditemukan")}
                </span>
              </p>
              {status !== null && (
                <p className="mt-3">
                  <StatusPill status={status} />
                </p>
              )}
            </div>
          </div>

          {canWriteTo(recipient) && (
            <>
              <fieldset>
                <legend className={label}>Alasan menghubungi</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {reasons.map((item, i) => (
                    <label key={item.label} className={chip}>
                      <input
                        type="radio"
                        name="alasan"
                        checked={reason === i}
                        onChange={() => setPicked(i)}
                        className="sr-only"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className={label}>Bahasa</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {LANGS.map(({ code, label: name }) => (
                    <label key={code} className={chip}>
                      <input
                        type="radio"
                        name="bahasa"
                        checked={lang === code}
                        onChange={() => setLang(code)}
                        className="sr-only"
                      />
                      {name}
                    </label>
                  ))}
                </div>
                {lang === "nl" && (
                  <p className="mt-3 text-[0.9375rem]">Minta penutur asli memeriksa sebelum dikirim.</p>
                )}
              </fieldset>
            </>
          )}
        </div>

        {canWriteTo(recipient) ? (
          <div className="min-w-0">
            <div className="rounded-panel bg-kertas p-4 sm:p-6">
              <p className="text-[0.9375rem]">
                <span className={label}>Subjek</span> <span lang={lang}>{draft.subject}</span>
              </p>
              <label htmlFor="isi-pesan" className="sr-only">
                Isi pesan
              </label>
              <textarea
                ref={text}
                id="isi-pesan"
                lang={lang}
                value={body}
                onChange={(event) => {
                  editDraft(key, event.target.value);
                  setCopied(null);
                }}
                className="mt-3 block field-sizing-content min-h-96 w-full resize-none rounded-card border-[1.5px] border-edge bg-white p-4 leading-relaxed sm:p-5"
              />
            </div>

            <div className="mt-5 space-y-2 text-[0.9375rem]">
              {blanks.length > 0 && (
                <p>
                  <strong className="font-bold text-midnight">Lengkapi dulu:</strong> {blanks.join(", ")}. Kairou tidak
                  menebak yang belum Anda isi.
                </p>
              )}
              <p>{COUNTRY_NOTICE[prospect.country]} Ini pegangan awal, bukan nasihat hukum.</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={copy} className={`${mainButtonClass} inline-flex items-center gap-2`}>
                <Icon name={copied === key ? "check" : "copy"} />
                {copied === key ? "Tersalin" : "Salin pesan"}
              </button>
              {(status ?? 0) < CONTACTED ? (
                <button
                  type="button"
                  onClick={() => setStatus(recipient, CONTACTED, prospect.name)}
                  className={buttonClass}
                >
                  Tandai sudah dihubungi
                </button>
              ) : (
                <p>
                  Belum dibalas? Coba sekali lagi hari Selasa, dengan alasan baru. <Link href="/daftar">Buka Daftar</Link>
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="self-start rounded-panel bg-kertas p-6">
            <h2 className="text-xl font-extrabold text-midnight">Draf untuk Arab Saudi belum dibuka</h2>
            <p className="mt-2 max-w-[34rem]">
              Aturan email penawaran di sana masih harus diteliti. Selama belum jelas, Kairou tidak menyarankan isi pesan
              apa pun.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
