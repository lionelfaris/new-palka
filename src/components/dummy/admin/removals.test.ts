import { beforeEach, expect, test } from "vitest";
import { getRemovals, isHidden, markFake, removeCompany, resetRemovals, sameOwner, undoFake } from "./removals";

beforeEach(resetRemovals);

test("yang ditampilkan dari pengirim hanya domain emailnya", () => {
  for (const { company, domain, senderDomain } of getRemovals()) {
    expect(company).toMatch(/^Contoh /);
    expect(domain).toMatch(/^[a-z-]+\.example$/);
    expect(senderDomain).toMatch(/^[a-z-]+\.example$/);
  }
});

test("domain pengirim dicocokkan dengan domain perusahaan", () => {
  expect(sameOwner("contoh-lilin.example", "contoh-lilin.example")).toBe(true);
  expect(sameOwner("mail.contoh-lilin.example", "contoh-lilin.example")).toBe(true);
  expect(sameOwner("Contoh-Lilin.example", "contoh-lilin.example")).toBe(true);
  // Mirip saja tidak cukup.
  expect(sameOwner("contoh-lllin.example", "contoh-lilin.example")).toBe(false);
  expect(sameOwner("palsu-contoh-lilin.example", "contoh-lilin.example")).toBe(false);
  expect(sameOwner("email-gratis.example", "contoh-lilin.example")).toBe(false);
  expect(sameOwner(null, "contoh-lilin.example")).toBe(false);
});

test("contohnya memuat satu yang cocok dan satu yang mencurigakan", () => {
  expect(getRemovals().map(({ senderDomain, domain }) => sameOwner(senderDomain, domain)).sort()).toEqual([false, true]);
});

test("permintaan yang sah menghapus datanya dan juga email pengirimnya", () => {
  const [{ id }] = getRemovals();
  removeCompany(id);
  expect(getRemovals().find((request) => request.id === id)).toMatchObject({
    decision: "removed",
    senderDomain: null,
    evidenceCount: 0,
  });
  // Perusahaannya tetap tidak boleh muncul lagi, dan itu tidak bisa diurungkan.
  expect(isHidden(getRemovals().find((request) => request.id === id)!)).toBe(true);
  markFake(id);
  undoFake(id);
  expect(getRemovals().find((request) => request.id === id)?.decision).toBe("removed");
});

test("permintaan palsu menampilkan lagi perusahaannya, dan bisa diurungkan", () => {
  const request = getRemovals()[1];
  expect(isHidden(request)).toBe(true);
  markFake(request.id);
  expect(isHidden(getRemovals()[1])).toBe(false);
  undoFake(request.id);
  expect(getRemovals()[1]).toEqual(request);
});
