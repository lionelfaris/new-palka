"use client";

import { useEffect, useRef } from "react";

// Satu titik untuk setiap perusahaan yang diperiksa, disusun seperti biji bunga matahari. Yang cocok menyala di
// tengah, dan yang paling cocok adalah titik coral. Dari pedoman merek hal. 19: banyak perusahaan, satu yang tepat.

type Counts = { checked: number; matched: number };

/** Setengah lebar gambar, dalam satuan gambarnya sendiri. */
const HALF = 275;
/** Luas tempat titik coral, setiap titik yang cocok, dan setiap titik lainnya. */
const CENTER = Math.PI * 31 ** 2;
const MATCHED = 15 ** 2;
const OTHER = 9.5 ** 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DURATION = 800;

/** Jari-jari cakram dibanding setengah lebar gambar. Luasnya mengikuti jumlah perusahaan. */
export const discRadius = ({ checked, matched }: Counts) =>
  Math.sqrt((CENTER + matched * MATCHED + (checked - matched) * OTHER) / Math.PI) / HALF;

const between = (from: number, to: number, progress: number) => from + (to - from) * progress;
const limit = (value: number) => Math.min(1, Math.max(0, value));

function paint(canvas: HTMLCanvasElement, { checked, matched, turn }: Counts & { turn: number }) {
  const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio));
  if (canvas.width !== width) canvas.width = canvas.height = width;
  const context = canvas.getContext("2d");
  if (!context) return;
  const scale = width / (2 * HALF);
  context.setTransform(scale, 0, 0, scale, width / 2, width / 2);
  context.clearRect(-HALF, -HALF, 2 * HALF, 2 * HALF);
  context.fillStyle = getComputedStyle(canvas).color;

  // Urutan ke-0 adalah titik coral, yang digambar sebagai elemen biasa di atas kanvas.
  let area = CENTER;
  for (let i = 1; i < checked; i++) {
    // 1 untuk yang cocok dan 0 untuk yang lain. Nilai di antaranya hanya muncul selama bergerak.
    const lit = limit(matched - i);
    const toEdge = limit((i - matched) / (checked - matched));
    area += between(OTHER, MATCHED, lit);
    const distance = Math.sqrt((area - OTHER / 2) / Math.PI);
    const angle = i * GOLDEN_ANGLE + turn;
    context.globalAlpha = between(between(0.5, 0.24, toEdge), 1, lit) * limit(checked - i);
    context.beginPath();
    context.arc(
      distance * Math.cos(angle),
      distance * Math.sin(angle),
      between(between(2.9, 1.8, toEdge), 4.7, lit),
      0,
      2 * Math.PI,
    );
    context.fill();
  }
}

/** Hiasan dari angka yang juga ditulis di sebelahnya, jadi tidak dibacakan pembaca layar. */
export function CompanyDisc(props: Counts & { best: string; className?: string }) {
  const { checked, matched } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef({ checked: 0, matched: 0, turn: 0 });

  useEffect(() => {
    const element = canvas.current!;
    const from = shown.current;
    const to = { checked, matched, turn: from.turn + 0.5 };
    const show = (state: typeof to) => {
      shown.current = state;
      paint(element, state);
    };
    const resized = new ResizeObserver(() => paint(element, shown.current));
    resized.observe(element);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(to);
      return () => resized.disconnect();
    }

    // Menunggu sampai terlihat, supaya perubahannya tidak terlewat saat cakramnya masih di bawah layar.
    let frame = 0;
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        visible.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const time = limit((now - start) / DURATION);
          const progress = 1 - (1 - time) ** 4;
          show({
            checked: between(from.checked, to.checked, progress),
            matched: between(from.matched, to.matched, progress),
            turn: between(from.turn, to.turn, progress),
          });
          if (time < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.35 },
    );
    visible.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      resized.disconnect();
    };
  }, [checked, matched]);

  return (
    <div aria-hidden className={`@container ${props.className ?? ""}`}>
      <div className="relative">
        <canvas ref={canvas} className="block aspect-square w-full" />
        {/* Lebarnya sama dengan titik coral di daftar langkah. Muncul lagi setiap kali yang paling cocok berganti. */}
        <span
          key={props.best}
          className="dot-in absolute top-1/2 left-1/2 size-[7%] -translate-1/2 rounded-full bg-coral"
        />
      </div>
      {/* Menempel ke tepi cakram, seberapa pun besarnya */}
      <p
        style={{ "--radius": discRadius(props) } as React.CSSProperties}
        className="mt-3 translate-y-[calc((var(--radius)-1)*50cqi)] text-center text-[0.9375rem] leading-snug text-balance text-soft transition-[translate] duration-800 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none"
      >
        Satu titik, satu perusahaan. Makin ke tengah, makin cocok.
      </p>
    </div>
  );
}
