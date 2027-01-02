import { createStore } from "../create-store";

// Siapa yang boleh masuk. Emailnya fiktif dan memakai nama bagian, bukan nama orang.
// Di versi jadi, daftar ini diperiksa di server (SPEC.md bagian 18.1).

export type Role = "user" | "admin";

export type User = {
  email: string;
  role: Role;
  access: "invited" | "active" | "revoked";
  /** Kapan terakhir dipakai. Ditulis relatif, supaya contohnya tidak terlihat basi. */
  seen: string | null;
  runsToday: number;
};

const START: readonly User[] = [
  { email: "admin@kairou.example", role: "admin", access: "active", seen: "Hari ini", runsToday: 0 },
  { email: "kurasi@kairou.example", role: "admin", access: "active", seen: "2 jam lalu", runsToday: 0 },
  { email: "ekspor@contoh-briket.example", role: "user", access: "active", seen: "10 menit lalu", runsToday: 1 },
  { email: "ekspor@contoh-kopi.example", role: "user", access: "active", seen: "1 jam lalu", runsToday: 3 },
  { email: "pemasaran@contoh-kelapa.example", role: "user", access: "active", seen: "4 jam lalu", runsToday: 2 },
  { email: "info@contoh-rempah.example", role: "user", access: "invited", seen: null, runsToday: 0 },
];

const store = createStore({ users: START });

export const getUsers = () => store.get().users;
export const useUsers = () => store.useStore().users;
export const resetUsers = store.reset;

const tidy = (email: string) => email.trim().toLowerCase();

export const findUser = (email: string) => getUsers().find((user) => user.email === tidy(email));
export const isOwnAccount = (email: string, signedIn: string | null) => email === signedIn;

function change(email: string, patch: Partial<User>) {
  store.set({ users: getUsers().map((user) => (user.email === email ? { ...user, ...patch } : user)) });
}

/** Penjelasan kenapa email ini belum bisa diundang, atau null. */
export function inviteProblem(email: string): string | null {
  const address = tidy(email);
  if (!address) return "Tulis emailnya dulu.";
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(address)) {
    return "Emailnya belum lengkap. Contoh yang benar: nama@perusahaan.com.";
  }
  const known = findUser(address);
  if (known?.access === "revoked") return "Akses email ini pernah dicabut. Pulihkan dari daftar di bawah.";
  return known ? "Email ini sudah ada di daftar." : null;
}

export function invite(email: string, role: Role) {
  if (inviteProblem(email)) return;
  store.set({ users: [...getUsers(), { email: tidy(email), role, access: "invited", seen: null, runsToday: 0 }] });
}

/** Undangan berubah menjadi akun begitu emailnya dipakai masuk. */
export const markSeen = (email: string) => change(email, { access: "active", seen: "Baru saja" });

/** Akun sendiri tidak bisa diubah, supaya selalu ada satu admin yang bisa masuk. */
export function setRole(email: string, role: Role, signedIn: string) {
  if (!isOwnAccount(email, signedIn)) change(email, { role });
}

export function revoke(email: string, signedIn: string) {
  if (!isOwnAccount(email, signedIn)) change(email, { access: "revoked" });
}

export const restore = (email: string) =>
  change(email, { access: findUser(email)?.seen ? "active" : "invited" });
