"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { COUNTS, findProspects, type Search } from "@/components/dummy/data";
import { fitLabel } from "@/components/dummy/labels";
import { Buyer, Risk } from "@/components/dummy/parts";
import { SearchSentence } from "@/components/dummy/sentence";
import { showResults } from "@/components/dummy/store";

/** Kalimat pencarian yang bagiannya bisa diganti. Contoh prospek di bawahnya langsung ikut berubah. */
export function SentenceFinder() {
  const router = useRouter();
  const [search, setSearch] = useState<Search>({ hs6: "440220", country: "GB", condition: 1 });
  const prospects = findProspects(search);
  const { matched } = COUNTS[search.hs6][search.country];

  return (
    <div className="mt-9">
      <SearchSentence
        search={search}
        onChange={(patch) => setSearch({ ...search, ...patch })}
        className="max-w-[56rem] text-[clamp(1.375rem,0.9rem+2.1vw,2.625rem)] leading-[1.75] font-bold tracking-[-0.02em]"
      />
      <p role="status" className="mt-5 text-soft">
        {prospects.length} contoh memenuhi syarat ini, dari {matched} perusahaan yang cocok.
      </p>
      {/* Kuncinya ikut pencarian, supaya kartunya masuk lagi setiap kali hasilnya berganti */}
      <ul
        key={Object.values(search).join("-")}
        className="on-light mt-5 grid gap-3 text-ink sm:grid-cols-2 lg:grid-cols-3"
      >
        {prospects.slice(0, 3).map((prospect, i) => (
          <li
            key={prospect.companyId}
            style={{ animationDelay: `${i * 70}ms` }}
            className={`card-in flex flex-col rounded-card bg-white p-5 ${i === 2 ? "sm:max-lg:hidden" : ""}`}
          >
            <Buyer prospect={prospect} />
            <p className="mt-4 text-lg leading-snug font-bold text-midnight">{prospect.name}</p>
            <p>{prospect.city}</p>
            <p className="mt-3 mb-5">{prospect.topEvidence.summary}.</p>
            <p className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-pasir pt-3.5 text-[0.9375rem]">
              <span>
                <span className="font-mono text-lg font-medium text-midnight">{prospect.matchScore}</span>{" "}
                <span className="font-semibold">{fitLabel(prospect.matchScore)}</span>
              </span>
              <Risk prospect={prospect} />
            </p>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          showResults(search);
          router.push("/cari");
        }}
        className="mt-6 rounded-full bg-kertas px-6 py-3 font-bold text-midnight transition-colors hover:bg-pasir"
      >
        Buka hasil lengkapnya
      </button>
    </div>
  );
}
