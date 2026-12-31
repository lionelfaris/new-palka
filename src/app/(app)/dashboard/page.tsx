import type { Metadata } from "next";
import { Suspense } from "react";
import { Workspace } from "@/components/chat/workspace";
import { Results } from "@/components/dashboard/results";
import { APP_NAME } from "@/lib/app";
import { parseView } from "@/lib/view";
import { chatMode } from "@/server/ai/model";

export const metadata: Metadata = { title: "Cari pembeli" };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<p className="min-h-dvh bg-water px-4 pt-5 text-xl font-bold sm:px-8">{APP_NAME}</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const view = parseView(await searchParams);
  return (
    <Workspace mode={chatMode()} hasResult={view !== null}>
      {view ? <Results view={view} /> : <p className="p-8 text-ink-soft">Hasilnya akan muncul di sini.</p>}
    </Workspace>
  );
}
