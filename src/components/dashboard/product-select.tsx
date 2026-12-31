"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import type { Product } from "@/lib/app";
import { formatHs } from "@/lib/format";
import { viewHref, type View } from "@/lib/view";

export function ProductSelect({ products, view }: { products: readonly Product[]; view: View }) {
  const router = useRouter();
  const [selected, setSelected] = useOptimistic(view.hs6);

  return (
    <label className="min-w-0">
      <span className="sr-only">Produk</span>
      <select
        className="w-full rounded-[3px] border border-ink bg-white py-1.5 pr-2 pl-3 font-medium"
        value={selected}
        onChange={(event) => {
          const hs6 = event.target.value;
          startTransition(() => {
            setSelected(hs6);
            router.push(viewHref({ hs6, tab: view.tab }), { scroll: false });
          });
        }}
      >
        {products.map((product) => (
          <option key={product.hs6} value={product.hs6}>
            {product.name} ({formatHs(product.hs6)})
          </option>
        ))}
      </select>
    </label>
  );
}
