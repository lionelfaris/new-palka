import { expect, test } from "vitest";
import { PROSPECTS } from "./data";
import { canWriteTo, LANGS, reasonsFor, writeMessage } from "./message";

const DRAFTS = PROSPECTS.filter(({ companyId }) => canWriteTo(companyId)).flatMap((prospect) =>
  reasonsFor(prospect).flatMap((reason) =>
    LANGS.map(({ code }) => ({ name: `${prospect.name} / ${reason.label} / ${code}`, ...writeMessage(prospect, reason, code) })),
  ),
);

test("setiap prospek punya alasan untuk dihubungi", () => {
  for (const prospect of PROSPECTS) expect(reasonsFor(prospect).length, prospect.name).toBeGreaterThan(0);
});

test("panjang draf 90 sampai 150 kata", () => {
  for (const { name, body } of DRAFTS) {
    const words = body.split(/\s+/).length;
    expect(words, name).toBeGreaterThanOrEqual(90);
    expect(words, name).toBeLessThanOrEqual(150);
  }
});

test("draf tidak menyebut catatan bea cukai, tidak mengarang fakta, dan bisa ditolak", () => {
  for (const { name, body } of DRAFTS) {
    expect(body, name).not.toMatch(/customs|douane|records/i);
    expect(body, name).not.toMatch(/\bour\b(?! specifications)/);
    for (const fact of ["[kota asal]", "[kapasitas]", "[pesanan minimum]", "[Nama Anda]", "[Nama buyer]"]) {
      expect(body, name).toContain(fact);
    }
    expect(body, name).toMatch(/reply "no"|Antwoord dan met "nee"/);
  }
});

test("draf untuk Arab Saudi belum dibuka", () => {
  for (const { companyId, country } of PROSPECTS) expect(canWriteTo(companyId)).toBe(country !== "SA");
});
