const SIZES = ["size-1", "size-1.5", "size-2", "size-2.5", "size-3"];

/** Jalur titik: membesar ke kanan dan berakhir di coral. Bergerak sebagai tanda sedang bekerja, kecuali `still`. */
export function Trail({ still = false }: { still?: boolean }) {
  return (
    <span aria-hidden className={`inline-flex items-center gap-1.5 ${still ? "" : "trail"}`}>
      {SIZES.map((size, i) => (
        <span
          key={size}
          style={{ "--i": i } as React.CSSProperties}
          className={`rounded-full ${size} ${i === SIZES.length - 1 ? "bg-coral" : "bg-current"}`}
        />
      ))}
    </span>
  );
}
