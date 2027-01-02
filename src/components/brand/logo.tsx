// Jalur vektor asli dari pedoman merek Kairou, hal. 8. Jangan diketik ulang, dimiringkan, atau diwarnai ulang.
const K =
  "M67.18 0.89C46.14 4.75 28.79 21.09 23.79 41.95C21.64 51 21.46 60.62 20.54 69.88C14.04 134.57 3.32 198.83 0.25 263.87C-0.37 277.09 -0.41 289.56 7.58 300.85C23.3 323.12 56.9 324.43 74.29 303.44C77.68 299.4 80.27 294.7 81.89 289.69C84.39 281.96 85.01 273.53 86.41 265.54C88.52 253.42 90.89 241.34 93.4 229.31C94.45 224.39 96.73 205.33 103.63 205.94C110.44 206.51 121.51 232.6 124.67 238.83C128.62 246.7 132.53 254.56 136.57 262.38C149.79 288.11 162.61 311.56 194.45 315.21C249.88 321.58 283.83 254.43 245.53 213.76C232.18 199.53 211.85 194.83 194.15 188.42C174.3 181.3 154.53 173.84 134.5 167.25C127.39 164.92 115.36 163.08 112.59 154.91C110.22 147.84 117.11 126.98 118.96 118.98C121.64 107.61 124.27 96.19 126.82 84.73C132.09 60.62 136.53 40.55 119.18 19.73C112.77 12.08 104.34 6.24 94.89 2.99C86.02 -0.08 76.4 -0.78 67.18 0.89Z";
const WORDMARK =
  "M357.61 87.6L383.85 87.6L383.85 175.34L417.46 128.6L450.26 128.6L417.05 173.7L455.18 231.1L423.61 231.1L399.84 192.56L383.85 212.65L383.85 231.1L357.61 231.1ZM536.77 128.6L563.01 128.6L563.01 231.1L536.77 231.1ZM573.66 128.6L599.9 128.6L599.9 231.1L573.66 231.1ZM616.3 128.6L642.54 128.6L642.54 231.1L616.3 231.1ZM640.49 149.1C647.05 133.52 661.81 127.37 682.31 127.78L682.31 153.61C656.89 153.2 642.54 165.09 642.54 190.1ZM805.3 128.6L831.54 128.6L831.54 185.59C831.54 199.53 839.74 206.5 852.45 206.5C865.16 206.5 873.36 199.53 873.36 185.59L873.36 128.6L899.6 128.6L899.6 184.36C899.6 213.06 880.33 232.33 852.45 232.33C824.57 232.33 805.3 213.06 805.3 184.36ZM458.05 179.85A52.48 52.48 0 1 1 563.01 179.85A52.48 52.48 0 1 1 458.05 179.85ZM484.29 179.85A26.24 26.24 0 1 0 536.77 179.85A26.24 26.24 0 1 0 484.29 179.85ZM688.46 179.85A52.48 52.48 0 1 1 793.42 179.85A52.48 52.48 0 1 1 688.46 179.85ZM714.7 179.85A26.24 26.24 0 1 0 767.18 179.85A26.24 26.24 0 1 0 714.7 179.85Z";

/** Logo utama. Warna hurufnya mengikuti warna teks: Midnight di latar terang, Kertas di latar Midnight. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 899.6 318.4" role="img" aria-label="Kairou" className={`block ${className}`}>
      <path fill="currentColor" d={K} />
      <circle className="fill-coral" cx="203.1" cy="61.41" r="52.6" />
      <path fill="currentColor" d={WORDMARK} />
      <circle fill="currentColor" cx="586.78" cy="102.77" r="15.17" />
    </svg>
  );
}

/** Huruf K sebagai bentuk besar di latar. Hanya hiasan. Dengan `dot={false}`, tempat titiknya masih kosong. */
export function BigK({ className = "", dot }: { className?: string; dot?: boolean }) {
  return (
    <svg viewBox="0 0 261.87 318.4" aria-hidden className={`pointer-events-none ${className}`}>
      <path fill="currentColor" d={K} />
      {dot && <circle className="dot-in fill-coral" cx="203.1" cy="61.41" r="52.6" />}
      {dot === false && (
        <circle
          className="stroke-edge"
          cx="203.1"
          cy="61.41"
          r="51.6"
          fill="none"
          strokeWidth="1.5"
          strokeDasharray="1.2 8.063"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
