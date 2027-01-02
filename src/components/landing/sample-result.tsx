import { addMonths, monthLong, monthShort } from "@/lib/format";
import { SAMPLE } from "./sample";

const MONTHS = Array.from({ length: 12 }, (_, i) => addMonths(SAMPLE.from, i));

/** Contoh hasil di halaman depan. Datanya asli dan berlabel contoh, lihat sample.ts. */
export function SampleResult() {
  const period = `${monthLong(MONTHS[0])} sampai ${monthLong(MONTHS[11])}`;
  return (
    <figure className="mt-10 max-sm:-mx-3">
      <div className="overflow-hidden rounded-panel bg-pasir px-3 pt-3 sm:px-8 sm:pt-8 lg:px-12 lg:pt-12">
        <div className="grid overflow-hidden rounded-t-card bg-white lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div className="on-midnight bg-midnight p-5 text-[0.9375rem] text-kertas">
            <p className="ml-10 rounded-card rounded-br-[0.3rem] bg-midnight-soft px-4 py-2.5 font-medium">
              Siapa importir briket arang tempurung di Inggris?
            </p>
            <p className="mt-4">
              Ada {SAMPLE.total} importir {SAMPLE.product} (4402.20) di Inggris. Paling sering tercatat:{" "}
              {SAMPLE.rows[0].name}, 11 bulan.
            </p>
          </div>
          <div className="@container min-w-0 px-4 pt-6 sm:px-7">
            <h3 className="max-w-[26em] text-xl leading-tight font-extrabold text-midnight sm:text-2xl">
              {SAMPLE.total} perusahaan di Inggris mengimpor {SAMPLE.product}, {SAMPLE.regular} di antaranya rutin
            </h3>
            <table className="importers mt-5">
              <caption className="sr-only">Contoh bulan impor lima perusahaan, {period}</caption>
              <thead>
                <tr className="scale">
                  <th scope="col">Perusahaan</th>
                  {MONTHS.map((month) => (
                    <th key={month} scope="col" className="month pb-1.5!">
                      <span className="sr-only">{monthLong(month)}</span>
                      <span aria-hidden className="@max-compact:hidden">
                        {monthShort(month)}
                      </span>
                      <span aria-hidden className="@compact:hidden">
                        {monthShort(month)[0]}
                      </span>
                    </th>
                  ))}
                  <th scope="col" className="total">
                    Bulan
                  </th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE.rows.map(({ name, place, months }) => (
                  <tr key={name}>
                    <th scope="row">
                      <span className="font-bold">{name}</span>
                      <span className="block text-soft">{place}</span>
                    </th>
                    {[...months].map((recorded, i) => (
                      <td key={i} className={`month ${recorded === "1" && months[i + 1] === "1" ? "joined" : ""}`}>
                        <span className={recorded === "1" ? "mark" : "none"} />
                        <span className="sr-only">{recorded === "1" ? "mengimpor" : "tidak ada"}</span>
                      </td>
                    ))}
                    <td className="total">{months.replaceAll("0", "").length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 flex flex-wrap justify-between gap-x-8 gap-y-1 text-sm text-soft max-sm:px-3">
        <span>
          <strong className="font-bold text-ink">Contoh hasil.</strong> Perusahaan di atas tercatat di HMRC, bukan klien
          Kairou.
        </span>
        <span>HMRC UK Trade Info, {period}</span>
      </figcaption>
    </figure>
  );
}
