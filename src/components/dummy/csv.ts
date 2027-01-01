import { countryName, prospectById } from "./data";
import { fitLabel, riskText } from "./labels";
import { NEXT_STEPS, STATUSES, type Saved } from "./store";

/** Excel menjalankan sel yang diawali tanda ini sebagai rumus. Tanda petik di depannya mencegah itu. */
const FORMULA = /^[=+\-@\t\r]/;

export function toCsv(rows: readonly (readonly (string | number)[])[]): string {
  const cell = (value: string | number) => {
    const text = typeof value === "string" && FORMULA.test(value) ? `'${value}` : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  // BOM di depan supaya Excel membaca huruf seperti é dengan benar.
  return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}

export function savedToCsv(saved: readonly Saved[]): string {
  return toCsv([
    ["Perusahaan", "Kota", "Negara", "Jabatan buyer", "Status", "Langkah berikutnya", "Skor", "Kecocokan", "Risiko"],
    ...saved.map(({ id, status }) => {
      const prospect = prospectById(id);
      return [
        prospect.name,
        prospect.city ?? "",
        countryName(prospect.country),
        prospect.buyer,
        STATUSES[status],
        NEXT_STEPS[status],
        prospect.matchScore,
        fitLabel(prospect.matchScore),
        riskText(prospect),
      ];
    }),
  ]);
}
