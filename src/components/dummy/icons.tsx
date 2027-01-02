const PATHS = {
  check: "m5 10.5 3.4 3.4L15 6.8",
  close: "m5.5 5.5 9 9m0-9-9 9",
  minus: "M5 10h10",
  plus: "M10 5v10M5 10h10",
  pause: "M7 5v10m6-10v10",
  play: "M7 4.8v10.4l8.2-5.2z",
  copy: "M7.5 7.5V5A1.5 1.5 0 0 1 9 3.5h6A1.5 1.5 0 0 1 16.5 5v6a1.5 1.5 0 0 1-1.5 1.5h-2.5M5 7.5h6A1.5 1.5 0 0 1 12.5 9v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 15V9A1.5 1.5 0 0 1 5 7.5Z",
};

/** Ikon garis kecil. Selalu dipakai bersama teks, jadi disembunyikan dari pembaca layar. */
export function Icon({ name, className = "size-5" }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
