import { conditionsOf, COUNTRIES, DUMMY_PRODUCTS, type Country, type Hs6, type Search } from "./data";

/** Pencarian sebagai kalimat. Setiap bagian yang bergaris bawah bisa diganti, dan hasilnya langsung ikut. */
export function SearchSentence(props: {
  search: Search;
  onChange: (patch: Partial<Search>) => void;
  className?: string;
}) {
  const { search, onChange } = props;
  return (
    <p className={props.className}>
      Cari importir{" "}
      <Part label="Produk" value={search.hs6} onChange={(value) => onChange({ hs6: value as Hs6 })}>
        {DUMMY_PRODUCTS.map(({ hs6, short }) => (
          <option key={hs6} value={hs6}>
            {short}
          </option>
        ))}
      </Part>{" "}
      di{" "}
      <Part label="Negara" value={search.country} onChange={(value) => onChange({ country: value as Country })}>
        {COUNTRIES.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </Part>{" "}
      yang{" "}
      <Part label="Syarat" value={search.condition} onChange={(value) => onChange({ condition: Number(value) })}>
        {conditionsOf(search.country).map(({ label }, i) => (
          <option key={label} value={i}>
            {label}
          </option>
        ))}
      </Part>
    </p>
  );
}

function Part(props: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      aria-label={props.label}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
      className="part"
    >
      {props.children}
    </select>
  );
}
