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
    <label className="min-w-0 @max-compact:flex-1">
      <span className="sr-only">Produk</span>
      <select
        className="select-pill w-full rounded-full border-[1.5px] border-edge py-2 pl-4 text-[0.9375rem] font-semibold text-midnight hover:border-midnight"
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
