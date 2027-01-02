import { flushSync } from "react-dom";

/**
 * Untuk tombol yang ikut hilang setelah ditekan. Tanpa ini fokusnya jatuh ke awal halaman, dan pengguna keyboard
 * harus mencari tempatnya lagi.
 */
export function thenFocus(update: () => void, target: React.RefObject<HTMLElement | null>) {
  flushSync(update);
  target.current?.focus();
}
