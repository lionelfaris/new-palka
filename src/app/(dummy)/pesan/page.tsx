import type { Metadata } from "next";
import { ComposeScreen } from "@/components/dummy/compose";

export const metadata: Metadata = { title: "Pesan" };

export default function ComposePage() {
  return <ComposeScreen />;
}
