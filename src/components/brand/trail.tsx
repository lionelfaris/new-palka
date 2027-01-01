const SIZES = ["size-1", "size-1.5", "size-2", "size-2.5", "size-3"];

/** Jalur titik: tanda sedang bekerja. Membesar ke kanan dan berakhir di coral. */
export function Trail() {
  return (
    <span aria-hidden className="trail inline-flex items-center gap-1.5">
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
