import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Setiap test memuat ulang modulnya, seperti halaman yang baru dibuka.
const open = async () => ({ ...(await import("./session")), ...(await import("./admin/users")) });

function memory(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
    clear: () => data.clear(),
    key: (index) => [...data.keys()][index] ?? null,
    get length() {
      return data.size;
    },
  };
}

const ADMIN = "admin@kairou.example";
const EXPORTER = "ekspor@contoh-briket.example";
const STRANGER = "penjualan@contoh-rotan.example";

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("localStorage", memory());
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => vi.unstubAllGlobals());

test("admin masuk ke dashboard admin, eksportir ke Cari prospek", async () => {
  const page = await open();
  expect(page.getSession()).toBeNull();
  expect(page.signIn(ADMIN)).toEqual({ to: "/admin" });
  expect(page.getSession()).toBe(ADMIN);
  expect(page.signIn(EXPORTER)).toEqual({ to: "/cari" });
  expect(page.getSession()).toBe(EXPORTER);
});

test("email yang belum diundang ditolak sampai admin mengundangnya", async () => {
  const page = await open();
  expect(page.signIn(STRANGER)).toEqual({ refused: "uninvited" });
  expect(page.getSession()).toBeNull();

  page.invite(STRANGER, "user");
  expect(page.signIn(STRANGER)).toEqual({ to: "/cari" });
  expect(page.findUser(STRANGER)).toMatchObject({ access: "active", seen: "Baru saja" });
});

test("email yang aksesnya dicabut ditolak dengan alasan lain", async () => {
  const page = await open();
  page.revoke(EXPORTER, ADMIN);
  expect(page.signIn(EXPORTER)).toEqual({ refused: "revoked" });
  expect(page.getSession()).toBeNull();
});

test("setelah masuk kembali ke halaman yang tadi diminta, sekali saja", async () => {
  const page = await open();
  page.askToSignIn("/admin/biaya");
  expect(page.getDoor()).toEqual({ why: "needed", wanted: "/admin/biaya" });
  expect(page.signIn(ADMIN)).toEqual({ to: "/admin/biaya" });
  page.signOut();
  expect(page.signIn(ADMIN)).toEqual({ to: "/admin" });
});

test("yang sengaja keluar tidak disuruh masuk lagi ke halaman lama", async () => {
  const page = await open();
  page.signIn(ADMIN);
  page.signOut();
  // Halaman admin yang masih terbuka ikut meminta masuk begitu sesinya hilang.
  page.askToSignIn("/admin/kurasi");
  expect(page.getDoor()).toEqual({ why: "out", wanted: null });
});

test("ganti akun membawa akun berikutnya ke halaman yang tadi ditolak", async () => {
  const page = await open();
  page.signIn(EXPORTER);
  page.changeAccount("/admin/kurasi");
  expect(page.getSession()).toBeNull();
  expect(localStorage.length).toBe(0);
  expect(page.getDoor()).toEqual({ why: "needed", wanted: "/admin/kurasi" });
  expect(page.signIn(ADMIN)).toEqual({ to: "/admin/kurasi" });
});

test("halaman masuk ikut diberi tahu kenapa orangnya datang", async () => {
  const page = await open();
  const changed = vi.fn();
  page.subscribeSession(changed);
  page.askToSignIn("/admin");
  page.askToSignIn("/admin");
  expect(changed).toHaveBeenCalledOnce();
});

test("tetap masuk setelah halaman dimuat ulang, selama emailnya masih di daftar", async () => {
  (await open()).signIn(ADMIN);
  vi.resetModules();
  expect((await open()).getSession()).toBe(ADMIN);

  const page = await open();
  page.invite(STRANGER, "admin");
  page.signIn(STRANGER);
  // Undangan contoh hanya ada di ingatan halaman, jadi hilang saat dimuat ulang. Sesinya ikut tidak berlaku.
  vi.resetModules();
  expect((await open()).getSession()).toBeNull();
});

test("keluar menghapus ingatan di browser", async () => {
  const page = await open();
  page.signIn(ADMIN);
  expect(localStorage.length).toBe(1);
  page.signOut();
  expect(page.getSession()).toBeNull();
  expect(localStorage.length).toBe(0);
});

test("keluar di tab lain ikut mengakhiri sesi di tab ini", async () => {
  const page = await open();
  page.signIn(ADMIN);
  const changed = vi.fn();
  const stop = page.subscribeSession(changed);
  localStorage.clear();
  window.dispatchEvent(new Event("storage"));
  expect(changed).toHaveBeenCalledOnce();
  expect(page.getSession()).toBeNull();
  page.askToSignIn("/admin/pengguna");
  expect(page.getDoor()).toEqual({ why: "ended", wanted: "/admin/pengguna" });

  stop();
  changed.mockClear();
  page.signIn(ADMIN);
  expect(changed).not.toHaveBeenCalled();
});

test("browser yang melarang penyimpanan tetap bisa masuk dan keluar", async () => {
  const refuse = () => {
    throw new Error("SecurityError");
  };
  vi.stubGlobal("localStorage", { getItem: refuse, setItem: refuse, removeItem: refuse });
  const page = await open();
  expect(page.getSession()).toBeNull();
  expect(page.signIn(ADMIN)).toEqual({ to: "/admin" });
  expect(page.getSession()).toBe(ADMIN);
  page.signOut();
  expect(page.getSession()).toBeNull();
});
