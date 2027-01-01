import { expect, test } from "vitest";
import { PROSPECTS, prospectByName } from "./data";
import { savedToCsv, toCsv } from "./csv";
import {
  ask,
  CONTACTED,
  funnelStages,
  getState,
  INITIAL,
  remove,
  REPLIED,
  save,
  setStatus,
  statusOf,
} from "./store";

test("pertanyaan yang dikenal lanjut ke pilihan kode, yang lain tetap di kotak pertanyaan", () => {
  ask("kopi hijau");
  expect(getState()).toMatchObject({ phase: "choose", search: { hs6: "090111", condition: 0 } });
  ask("rotan");
  expect(getState()).toMatchObject({ phase: "ask", question: "rotan" });
});

test("menyimpan, mengubah status, dan menghapus", () => {
  const { companyId: id, name } = prospectByName("Contoh Koffie Import B.V.");
  save(id, name);
  save(id, name);
  expect(getState().saved.filter((entry) => entry.id === id)).toEqual([{ id, status: 0 }]);
  // Menyimpan saja tidak mengubah laporan.
  expect(funnelStages(getState().saved)).toEqual([86, 32, 9, 3]);

  setStatus(id, REPLIED, name);
  expect(funnelStages(getState().saved)).toEqual([86, 33, 10, 3]);
  expect(getState().notice).toBe("Contoh Koffie Import B.V.: Dibalas.");

  remove(id, name);
  expect(statusOf(getState().saved, id)).toBeNull();
  expect(getState().saved).toEqual(INITIAL.saved);
});

test("menandai prospek baru sebagai dihubungi sekaligus memasukkannya ke Daftar", () => {
  const { companyId: id, name } = prospectByName("Contoh Roastery Ltd");
  setStatus(id, CONTACTED, name);
  expect(statusOf(getState().saved, id)).toBe(CONTACTED);
  remove(id, name);
});

test("CSV aman dibuka di Excel", () => {
  expect(toCsv([["=1+1", 'dia bilang "ya"', "a,b", "@x", -5]])).toBe(
    `\uFEFF'=1+1,"dia bilang ""ya""","a,b",'@x,-5\r\n`,
  );
  const lines = savedToCsv(INITIAL.saved).trim().split("\r\n");
  expect(lines).toHaveLength(INITIAL.saved.length + 1);
  expect(lines[1]).toBe(
    "Contoh Charcoal Ltd,Manchester,Inggris,Kepala pembelian,Dibalas,Balas hari ini,95,Sangat cocok,Belum ditemukan tanda bahaya dari 7 pemeriksaan",
  );
  expect(PROSPECTS.every(({ name }) => !/^[=+\-@]/.test(name))).toBe(true);
});
