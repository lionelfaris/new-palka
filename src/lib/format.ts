const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const MONTHS_LONG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** Bulan ditulis sebagai angka YYYYMM, sama dengan MonthId di HMRC. */
export function splitMonth(monthId: number): { year: number; month: number } {
  return { year: Math.floor(monthId / 100), month: monthId % 100 };
}

export function addMonths(monthId: number, count: number): number {
  const { year, month } = splitMonth(monthId);
  const total = year * 12 + (month - 1) + count;
  return Math.floor(total / 12) * 100 + (total % 12) + 1;
}

export const monthShort = (monthId: number) => MONTHS_SHORT[splitMonth(monthId).month - 1];

export function monthLong(monthId: number): string {
  const { year, month } = splitMonth(monthId);
  return `${MONTHS_LONG[month - 1]} ${year}`;
}

export const formatHs = (hs6: string) => `${hs6.slice(0, 4)}.${hs6.slice(4)}`;

const oneDecimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export const formatNumber = (value: number) => whole.format(value);
export const formatRatio = (value: number) => oneDecimal.format(value);

export function formatUsd(value: number): string {
  if (value >= 999_950_000) return `US$${oneDecimal.format(value / 1e9)} miliar`;
  if (value >= 999_500) return `US$${oneDecimal.format(value / 1e6)} juta`;
  if (value >= 1_000) return `US$${whole.format(value / 1e3)} ribu`;
  return `US$${whole.format(value)}`;
}

const dateTime = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export const formatDateTime = (iso: string) => `${dateTime.format(new Date(iso))} WIB`;
