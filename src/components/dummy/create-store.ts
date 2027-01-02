import { useSyncExternalStore } from "react";

/** Ingatan kecil untuk layar contoh. Hanya ada di halaman yang sedang terbuka, jadi hilang saat dimuat ulang. */
export function createStore<State extends object>(initial: State) {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = () => state;

  function set(patch: Partial<State>) {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }

  const useStore = () => useSyncExternalStore(subscribe, get, () => initial);
  return { get, set, reset: () => set(initial), useStore };
}
