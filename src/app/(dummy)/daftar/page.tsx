import type { Metadata } from "next";
import { SavedScreen } from "@/components/dummy/saved";

export const metadata: Metadata = { title: "Daftar" };

export default function SavedPage() {
  return <SavedScreen />;
}
