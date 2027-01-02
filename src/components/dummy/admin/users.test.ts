import { beforeEach, expect, test } from "vitest";
import { getUsers, findUser, invite, inviteProblem, isOwnAccount, resetUsers, restore, revoke, setRole } from "./users";

beforeEach(resetUsers);

const ADMIN = "admin@kairou.example";
const EXPORTER = "ekspor@contoh-briket.example";

test("semua email contoh fiktif dan tidak memuat nama orang", () => {
  for (const { email } of getUsers()) {
    expect(email).toMatch(/\.example$/);
    // Bagian depannya nama jabatan atau bagian, bukan nama orang.
    expect(email.split("@")[0]).toMatch(/^(admin|kurasi|ekspor|pemasaran|info)$/);
  }
});

test("mengundang menambah satu email yang belum pernah masuk", () => {
  const before = getUsers().length;
  invite("  Penjualan@Contoh-Rotan.example ", "user");
  expect(getUsers()).toHaveLength(before + 1);
  expect(findUser("penjualan@contoh-rotan.example")).toMatchObject({
    email: "penjualan@contoh-rotan.example",
    role: "user",
    access: "invited",
    runsToday: 0,
  });
});

test("undangan yang keliru dijelaskan, bukan disimpan", () => {
  const before = getUsers();
  expect(inviteProblem("")).toBe("Tulis emailnya dulu.");
  expect(inviteProblem("contoh-rotan.example")).toBe("Emailnya belum lengkap. Contoh yang benar: nama@perusahaan.com.");
  expect(inviteProblem("penjualan@contoh")).toBe("Emailnya belum lengkap. Contoh yang benar: nama@perusahaan.com.");
  expect(inviteProblem(" EKSPOR@contoh-briket.example")).toBe("Email ini sudah ada di daftar.");
  expect(inviteProblem("penjualan@contoh-rotan.example")).toBeNull();

  invite(EXPORTER, "admin");
  invite("bukan email", "user");
  expect(getUsers()).toEqual(before);
});

test("email yang aksesnya dicabut dipulihkan, bukan diundang ulang", () => {
  revoke(EXPORTER, ADMIN);
  expect(findUser(EXPORTER)?.access).toBe("revoked");
  expect(inviteProblem(EXPORTER)).toBe("Akses email ini pernah dicabut. Pulihkan dari daftar di bawah.");
  restore(EXPORTER);
  expect(findUser(EXPORTER)?.access).toBe("active");
});

test("yang belum pernah masuk tetap berstatus diundang setelah dipulihkan", () => {
  revoke("info@contoh-rempah.example", ADMIN);
  restore("info@contoh-rempah.example");
  expect(findUser("info@contoh-rempah.example")?.access).toBe("invited");
});

test("admin tidak bisa mengubah peran atau mencabut akses akunnya sendiri", () => {
  expect(isOwnAccount(ADMIN, ADMIN)).toBe(true);
  setRole(ADMIN, "user", ADMIN);
  revoke(ADMIN, ADMIN);
  expect(findUser(ADMIN)).toMatchObject({ role: "admin", access: "active" });

  setRole(EXPORTER, "admin", ADMIN);
  expect(findUser(EXPORTER)?.role).toBe("admin");
});
