import type { Role } from "./users";

export const ROLE_NAME: Record<Role, string> = { user: "Eksportir", admin: "Admin" };

const dollars = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Biaya kecil, jadi sennya selalu ditulis. Angka bulat ditulis tanpa koma, misalnya batas US$6. */
export const usd = (value: number) => `US$${Number.isInteger(value) ? value : dollars.format(value)}`;

/** Hari relatif, supaya contohnya tidak terlihat basi. */
export const dayName = (ago: number) => (ago === 0 ? "Hari ini" : ago === 1 ? "Kemarin" : `${ago} hari lalu`);
