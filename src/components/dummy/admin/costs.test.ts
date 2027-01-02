import { beforeEach, expect, test } from "vitest";
import { findUser, getUsers, invite, resetUsers } from "./users";
import {
  costOf,
  DAYS,
  getLimits,
  held,
  MAX_DAILY,
  partsOf,
  pauseReason,
  resetLimits,
  RUN_USD,
  runsWithin,
  setLimits,
  worstDay,
} from "./costs";

beforeEach(() => {
  resetUsers();
  resetLimits();
});

test("biaya mengikuti hitungan SPEC.md bagian 23", () => {
  expect(RUN_USD).toBeCloseTo(0.366, 6);
  expect(costOf({ runs: 15, drafts: 0, messages: 0 })).toBeCloseTo(5.49, 6);
  // Batas US$6 cukup untuk 15 riset, dan sisanya sekitar 60 draf email.
  expect(costOf({ runs: 15, drafts: 60, messages: 0 })).toBeLessThan(6);
  for (const day of DAYS) {
    expect(partsOf(day).reduce((sum, { usd }) => sum + usd, 0)).toBeCloseTo(costOf(day), 9);
  }
});

test("riset hari ini sama dengan jumlah riset semua pengguna", () => {
  expect(DAYS).toHaveLength(14);
  expect(DAYS.at(-1)!.runs).toBe(getUsers().reduce((sum, { runsToday }) => sum + runsToday, 0));
});

test("berapa riset yang muat dalam satu batas", () => {
  expect(runsWithin(6)).toBe(16);
  expect(runsWithin(0.366)).toBe(1);
  expect(runsWithin(0.36)).toBe(0);
  expect(runsWithin(0)).toBe(0);
});

test("batas yang lebih rendah menahan sebagian riset", () => {
  const busy = { runs: 10, drafts: 5, messages: 10 };
  expect(held(busy, 6)).toBe(0);
  // Draf dan obrolan memakan US$0,05 lebih dulu, jadi dari US$2 tersisa tempat untuk 5 riset.
  expect(held(busy, 2)).toBe(5);
  expect(held(busy, 0)).toBe(10);
  expect(held({ runs: 0, drafts: 0, messages: 0 }, 0)).toBe(0);
  // Dengan batas sekarang, tidak ada hari yang tertahan.
  expect(DAYS.every((day) => held(day, getLimits().daily) === 0)).toBe(true);
});

test("hari terburuk dihitung dari eksportir yang boleh masuk", () => {
  // Empat eksportir, tiga riset masing-masing. Admin tidak ikut dihitung.
  expect(worstDay(getUsers(), 3)).toEqual({ exporters: 4, runs: 12 });
  invite("penjualan@contoh-rotan.example", "user");
  expect(worstDay(getUsers(), 3)).toEqual({ exporters: 5, runs: 15 });
});

test("riset baru ditahan kalau batas harian atau kuota orangnya sudah habis", () => {
  const exporter = findUser("ekspor@contoh-briket.example")!;
  const quota = "Kuota riset hari ini sudah terpakai. Kuota kembali pukul 00.00 WIB.";
  const budget = "Riset baru sedang dijeda sampai besok. Hasil lama tetap bisa dibuka.";
  // Akun eksportir di halaman masuk harus bisa mencoba riset.
  expect(pauseReason({ daily: 6, perUser: 3 }, exporter)).toBeNull();
  expect(pauseReason({ daily: 6, perUser: 1 }, exporter)).toBe(quota);
  expect(pauseReason({ daily: 6, perUser: 1 }, null)).toBeNull();
  // Hari ini sudah terpakai US$2,26. Sisanya harus cukup untuk satu riset penuh lagi.
  expect(pauseReason({ daily: 2.5, perUser: 3 }, null)).toBe(budget);
  expect(pauseReason({ daily: 3, perUser: 3 }, null)).toBeNull();
  // Kalau keduanya habis, yang berlaku untuk semua orang disebut dulu.
  expect(pauseReason({ daily: 0, perUser: 1 }, exporter)).toBe(budget);
});

test("batas baru disimpan dalam rentang yang masuk akal", () => {
  expect(getLimits()).toEqual({ daily: 6, perUser: 3 });
  setLimits({ daily: 7.5 });
  expect(getLimits()).toEqual({ daily: 7.5, perUser: 3 });
  setLimits({ daily: 999, perUser: 0 });
  expect(getLimits()).toEqual({ daily: MAX_DAILY, perUser: 1 });
  setLimits({ daily: -1, perUser: 99 });
  expect(getLimits()).toEqual({ daily: 0, perUser: 5 });
});
