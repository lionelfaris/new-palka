import Link from "next/link";
import { Icon } from "@/components/dummy/icons";
import { formatNumber } from "@/lib/format";
import { BEST_VALUE, FEATURES, PLANS, type FeatureValue } from "./plans";

/** Paket berdampingan. Di layar lebar setiap barisnya sejajar di semua paket. */
export function PlanList({ heading: Heading }: { heading: "h2" | "h3" }) {
  return (
    <ul className="grid gap-x-10 @compact:grid-cols-2 @table:grid-cols-4 @table:gap-x-0">
      {PLANS.map((plan) => (
        <li
          key={plan.name}
          className="row-span-6 grid grid-rows-subgrid border-pasir text-midnight @max-compact:not-first:border-t @max-table:grid-cols-[minmax(0,1fr)_auto] @max-table:py-7 @table:pr-6"
        >
          <Searches count={plan.searches} />
          <Heading className="col-start-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-extrabold">
            {plan.name}
            {plan === BEST_VALUE && (
              <span className="rounded-full bg-coral-soft px-3 py-1 text-sm leading-5 font-bold tracking-normal text-ink">
                Paling hemat
              </span>
            )}
          </Heading>
          <p className="col-start-1 mt-1.5 max-w-[15rem] pr-4 text-pretty text-ink">{plan.audience}</p>
          <p className="col-span-full mt-6 text-[2rem] leading-none font-extrabold tracking-[-0.03em]">
            Rp{formatNumber(plan.price)}
          </p>
          <p className="col-span-full mt-2 text-ink">per bulan, {plan.searches} pencarian</p>
          <Link
            href={plan.price === 0 ? "/cari" : "/masuk"}
            className={`col-span-full mt-6 rounded-full border-[1.5px] px-6 py-2.5 text-center font-bold no-underline transition-colors @max-table:w-fit ${
              plan.price === 0
                ? "border-coral bg-coral text-ink hover:border-coral-soft hover:bg-coral-soft"
                : "border-edge hover:border-midnight hover:bg-kertas"
            }`}
          >
            {plan.price === 0 ? "Coba gratis" : `Pilih ${plan.name}`}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Satu titik untuk setiap pencarian. Susunannya sama dengan cakram di halaman depan, seperti biji bunga matahari. */
function Searches({ count }: { count: number }) {
  const half = 5 * Math.sqrt(count) + 3;
  return (
    <svg
      aria-hidden
      viewBox={[-half, -half, 2 * half, 2 * half].join(" ")}
      width={2 * half}
      fill="currentColor"
      className="@max-table:col-start-2 @max-table:row-span-2 @max-table:row-start-1 @max-table:justify-self-end @table:mb-5 @table:self-end"
    >
      {Array.from({ length: count }, (_, i) => {
        const distance = 5 * Math.sqrt(i + 0.5);
        const angle = i * Math.PI * (3 - Math.sqrt(5));
        return (
          <circle
            key={i}
            r="3"
            cx={(distance * Math.cos(angle)).toFixed(2)}
            cy={(distance * Math.sin(angle)).toFixed(2)}
          />
        );
      })}
    </svg>
  );
}

// Peran tabelnya ditulis lagi, karena sebagian browser melupakannya saat barisnya diubah menjadi grid.
const row = "@max-compact:grid @max-compact:grid-cols-4";

/** Isi setiap paket. Di layar sempit nama fiturnya di atas, dan isi keempat paket berjajar di bawahnya. */
export function PlanTable() {
  return (
    <table
      role="table"
      className="w-full table-fixed border-separate border-spacing-0 text-left text-midnight @max-compact:block"
    >
      <caption className="text-left text-2xl font-extrabold tracking-[-0.03em] @max-compact:block @compact:sr-only">
        Isi setiap paket
      </caption>
      {/* Bayangannya menutupi ujung bilah kelompok, yang lebih lebar dari tabelnya, saat lewat di bawah nama paket */}
      <thead
        role="rowgroup"
        className="sticky top-0 z-1 bg-white shadow-[-0.75rem_0_0_var(--color-white),0.75rem_0_0_var(--color-white)] @max-compact:block"
      >
        <tr role="row" className={`${row} border-midnight @max-compact:border-b-[1.5px]`}>
          <th
            role="columnheader"
            scope="col"
            className="w-[34%] border-midnight pt-5 pb-3 text-2xl font-extrabold tracking-[-0.03em] @max-compact:sr-only @compact:border-b-[1.5px] @table:w-[22%]"
          >
            Isi paket
          </th>
          {PLANS.map(({ name }) => (
            <th
              key={name}
              role="columnheader"
              scope="col"
              className="border-midnight pt-5 pb-3 align-bottom text-lg font-bold @compact:border-b-[1.5px]"
            >
              {name}
            </th>
          ))}
        </tr>
      </thead>
      {FEATURES.map(({ group, features }) => (
        <tbody key={group} role="rowgroup" className="@max-compact:block">
          <tr role="row" className="@max-compact:block">
            <th
              role="rowheader"
              scope="rowgroup"
              colSpan={PLANS.length + 1}
              className="pt-6 pb-1 font-bold @max-compact:block"
            >
              <span className="-mx-3 block rounded-card bg-kertas px-3 py-3">{group}</span>
            </th>
          </tr>
          {features.map(({ label, values }, i) => {
            const line = i > 0 ? "border-t border-pasir" : "";
            return (
              <tr key={label} role="row" className={row}>
                <th
                  role="rowheader"
                  scope="row"
                  className={`py-4 pr-6 font-medium text-ink @max-compact:col-span-4 @max-compact:pb-2 ${line}`}
                >
                  {label}
                </th>
                {values.map((value, plan) => (
                  <td
                    key={PLANS[plan].name}
                    role="cell"
                    className={`pr-3 font-semibold @max-compact:border-none @max-compact:pb-4 @compact:py-4 ${line}`}
                  >
                    <Included value={value} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}

function Included({ value }: { value: FeatureValue }) {
  if (typeof value === "number") return formatNumber(value);
  if (typeof value === "string") return value;
  return value ? (
    <span className="grid size-6 place-items-center rounded-full bg-midnight text-kertas">
      <Icon name="check" className="size-4" />
      <span className="sr-only">Termasuk</span>
    </span>
  ) : (
    <span className="grid size-6 place-items-center">
      <span className="size-1 rounded-full bg-edge" />
      <span className="sr-only">Tidak termasuk</span>
    </span>
  );
}
