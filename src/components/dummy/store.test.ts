import { expect, test } from "vitest";
import { PROSPECTS, prospectByName } from "./data";
import { savedToCsv, toCsv } from "./csv";
import {
  ask,
  backTo,
  CONTACTED,
  failRun,
  finishRun,
  funnelStages,
  getState,
  INITIAL,
  isUnknown,
  remove,
  REPLIED,
  save,
  setStatus,
  startRun,
  statusOf,
} from "./store";

test("pertanyaan yang dikenal lanjut ke pilihan kode, yang lain tetap di kotak pertanyaan", () => {
  ask("kopi hijau");
  expect(getState()).toMatchObject({ phase: "choose", search: { hs6: "090111", condition: 0 } });
  ask("rotan");
  expect(getState()).toMatchObject({ phase: "ask", question: "rotan" });
});

test("produk yang memuat kata gagal membuat risetnya gagal satu kali", () => {
  ask("briket gagal");
  expect(getState()).toMatchObject({ phase: "choose", search: { hs6: "440220" }, willFail: true });
  startRun("440220", "GB");
  failRun();
  expect(getState()).toMatchObject({ phase: "failed", willFail: false });

  // Coba lagi memakai pilihan yang sama, dan kali ini berhasil.
  startRun(getState().search.hs6, getState().search.country);
  expect(getState()).toMatchObject({ phase: "run", search: { hs6: "440220", country: "GB" } });
  finishRun();
  expect(getState().phase).toBe("done");

  // Tanpa nama produk pun layarnya bisa dilihat, seperti di SPEC.md bagian 21.1.
  ask("gagal");
  expect(getState()).toMatchObject({ phase: "choose", willFail: true });
  ask("kopi hijau");
  expect(getState().willFail).toBe(false);
});

test("produk yang memuat kata rusak membuat layarnya gagal, lalu kotak pertanyaannya terbuka lagi", () => {
  ask("kopi rusak");
  expect(getState()).toMatchObject({ phase: "crash", search: { hs6: "090111" } });
  backTo("ask");
  expect(getState()).toMatchObject({ phase: "ask", question: "kopi rusak" });

  // Katanya harus utuh, dan boleh tanpa nama produk.
  ask("kopi kerusakan");
  expect(getState().phase).toBe("choose");
  ask("Rusak");
  expect(getState().phase).toBe("crash");
});

test("hanya produk di luar contoh yang disebut belum ada, juga setelah kembali ke kotak pertanyaan", () => {
  ask("rotan");
  expect(isUnknown(getState())).toBe(true);
  ask("kopi hijau");
  backTo("ask");
  expect(isUnknown(getState())).toBe(false);
  expect(isUnknown(INITIAL)).toBe(false);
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
