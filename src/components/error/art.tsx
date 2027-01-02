// Gambar halaman error, dari bahan yang sama dengan merek Kairou: bentuk Midnight dan satu titik coral.
// Semuanya hiasan. Artinya selalu ditulis di judul halamannya.

const svg = "pointer-events-none block h-auto w-full select-none text-midnight";

/** 404, dengan titik coral sebagai angka nolnya. */
export const MissingArt = () => (
  <svg viewBox="0 0 1400 486" aria-hidden className={svg}>
    <g fill="currentColor" fontSize="680" fontWeight="800">
      <text x="-14" y="486">
        4
      </text>
      <text x="1414" y="486" textAnchor="end">
        4
      </text>
    </g>
    <circle className="dot-in fill-coral" cx="700" cy="246" r="240" />
  </svg>
);

/** Jalur titik yang selalu berakhir di coral. Di sini titik terakhirnya terlepas. */
export const BrokenArt = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 1400 486" aria-hidden className={`${svg} ${className}`}>
    <g fill="currentColor">
      <circle cx="30" cy="170" r="22" />
      <circle cx="150" cy="170" r="38" />
      <circle cx="320" cy="170" r="62" />
      <circle cx="560" cy="170" r="98" />
    </g>
    <circle cx="880" cy="170" r="146" fill="none" stroke="var(--color-edge)" strokeWidth="5" strokeDasharray="4 26" strokeLinecap="round" />
    <circle className="dot-drop fill-coral" cx="1180" cy="340" r="146" />
  </svg>
);

/** Titik coral tertahan di depan pagar. */
export const ClosedArt = () => (
  <svg viewBox="0 0 1400 486" aria-hidden className={svg}>
    <circle className="dot-in fill-coral" cx="190" cy="330" r="156" />
    <g fill="currentColor">
      {[460, 656, 852, 1048, 1244].map((x) => (
        <rect key={x} x={x} width="156" height="700" rx="78" />
      ))}
    </g>
  </svg>
);
