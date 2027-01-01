import type { Metadata } from "next";
import { SearchScreen } from "@/components/dummy/search";

export const metadata: Metadata = { title: "Cari prospek" };

export default function SearchPage() {
  return <SearchScreen />;
}
