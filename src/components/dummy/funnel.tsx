import { formatNumber } from "@/lib/format";
import { STATUSES } from "./store";

/** Corong dari pedoman merek hal. 19. Semua batang memakai skala yang sama, mulai dari nol. */
export function Funnel(props: {
  stages: readonly number[];
  selected: number;
  onSelect: (stage: number) => void;
  /** Berapa batang yang sudah terlihat. Dipakai di halaman depan. */
  shown?: number;
}) {
  const { stages, selected, shown = stages.length } = props;
  const most = Math.max(...stages);
  return (
    <ul className="divide-y divide-pasir border-y border-pasir">
      {stages.map((count, i) => (
        <li key={STATUSES[i]}>
          <button
            type="button"
            aria-pressed={selected === i}
            onClick={() => props.onSelect(i)}
            className="grid w-full grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-kertas aria-pressed:bg-kertas @table:grid-cols-[8rem_minmax(0,1fr)_3.5rem] @table:px-3 @table:py-5 @table:text-lg"
          >
            <span className={`text-midnight ${selected === i ? "font-extrabold" : "font-semibold"}`}>{STATUSES[i]}</span>
            <span aria-hidden className="h-5 @table:h-9">
              <span
                className={`funnel-bar block h-full rounded-r-[0.25rem] ${i === stages.length - 1 ? "bg-coral" : "bg-midnight"}`}
                style={{ width: i < shown ? `${(count / most) * 100}%` : 0 }}
              />
            </span>
            <span className="text-right font-mono text-lg font-medium text-midnight @table:text-2xl">{formatNumber(count)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const percent = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

/** Arti satu tahap dalam kalimat, dihitung dari angkanya. */
export function explainStage(stages: readonly number[], stage: number): { title: string; text: string } {
  const [matched, contacted, replied, meeting] = stages;
  return [
    {
      title: `${matched - contacted} prospek belum dihubungi`,
      text: `Dari ${matched} yang cocok, ${contacted} sudah Anda hubungi (${percent(contacted, matched)}). Mulai dari skor tertinggi.`,
    },
    {
      title: `${contacted - replied} belum membalas`,
      text: "Hubungi sekali lagi dengan alasan baru. Kalau tetap tidak dibalas, lanjut ke prospek lain.",
    },
    {
      title: `${replied} dari ${contacted} membalas (${percent(replied, contacted)})`,
      text: "Balas di hari yang sama, dan periksa tanda waspadanya sebelum menyetujui syarat apa pun.",
    },
    {
      title: `${meeting} meeting dari ${replied} balasan`,
      text: "Siapkan sampel, harga, dan kapasitas per bulan sebelum bertemu.",
    },
  ][stage];
}
