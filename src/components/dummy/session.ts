import { useSyncExternalStore } from "react";
import { findUser, markSeen, useUsers, type Role, type User } from "./admin/users";

// Masuk dan keluar untuk tampilan contoh. Semuanya terjadi di browser, jadi tidak melindungi apa pun.
// Yang asli memakai Google dan diperiksa di server, di setiap permintaan (SPEC.md bagian 18.1, tugas B2).

/** Hanya emailnya yang diingat browser. Perannya selalu dibaca dari daftar pengguna. */
const KEY = "kairou-contoh-masuk";

/** Halaman pertama setelah masuk. */
export const HOME: Record<Role, string> = { user: "/cari", admin: "/admin" };

// ---------- Ingatan browser ----------
// Mode privat atau pengaturan perusahaan bisa melarangnya. Masuknya tetap jalan, hanya tidak bertahan.
function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function write(email: string | null) {
  try {
    if (email) localStorage.setItem(KEY, email);
    else localStorage.removeItem(KEY);
  } catch {}
}

// ---------- Sesi ----------
/** undefined: belum dibaca. */
let session: string | null | undefined;
const listeners = new Set<() => void>();

const allowed = (email: string | null) => {
  const user = email ? findUser(email) : undefined;
  return user && user.access !== "revoked" ? user.email : null;
};

function set(email: string | null, nextDoor = door) {
  session = email;
  door = nextDoor;
  for (const listener of listeners) listener();
}

export function getSession(): string | null {
  if (session === undefined) session = allowed(read());
  return session;
}

/** Keluar atau masuk di satu tab berlaku juga di tab lain. */
function followOtherTabs() {
  const now = allowed(read());
  if (now !== session) set(now, session && !now ? { why: "ended", wanted: null } : door);
}

export function subscribeSession(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", followOtherTabs);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", followOtherTabs);
  };
}

/** Akun yang sedang masuk. undefined selama belum diketahui, yaitu di server dan saat halaman baru dibuka. */
export function useSession(): User | null | undefined {
  const email = useSyncExternalStore(subscribeSession, getSession, () => undefined);
  const users = useUsers();
  if (email === undefined) return undefined;
  const user = users.find((entry) => entry.email === email);
  return user && user.access !== "revoked" ? user : null;
}

// ---------- Pintu masuk ----------
/** Kenapa orangnya ada di halaman masuk, dan halaman mana yang tadi dimintanya. */
type Door = { why: "needed" | "ended" | "out" | null; wanted: string | null };
const OPEN: Door = { why: null, wanted: null };
let door = OPEN;
export const getDoor = () => door;
export const useDoor = () => useSyncExternalStore(subscribeSession, getDoor, () => OPEN);

/** Dipanggil halaman yang butuh login. Yang baru saja sengaja keluar tidak dianggap meminta halaman itu. */
export function askToSignIn(wanted: string) {
  if (door.why === "out" || door.wanted === wanted) return;
  set(getSession(), { why: door.why ?? "needed", wanted });
}

export type Refusal = "uninvited" | "revoked";

export function signIn(email: string): { to: string } | { refused: Refusal } {
  const user = findUser(email);
  if (!user) return { refused: "uninvited" };
  if (user.access === "revoked") return { refused: "revoked" };
  markSeen(user.email);
  write(user.email);
  const to = door.wanted ?? HOME[user.role];
  set(user.email, OPEN);
  return { to };
}

export function signOut() {
  write(null);
  set(null, { why: "out", wanted: null });
}

/** Keluar untuk masuk lagi dengan akun lain, lalu kembali ke halaman ini kalau ada. */
export function changeAccount(wanted: string | null) {
  write(null);
  set(null, wanted ? { why: "needed", wanted } : OPEN);
}
