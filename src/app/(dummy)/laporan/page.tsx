import type { Metadata } from "next";
import { ReportScreen } from "@/components/dummy/report";

export const metadata: Metadata = { title: "Laporan" };

export default function ReportPage() {
  return <ReportScreen />;
}
