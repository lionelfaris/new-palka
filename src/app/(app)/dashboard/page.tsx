import type { Metadata } from "next";
import { Suspense } from "react";
import { BigK, Logo } from "@/components/brand/logo";
import { Workspace } from "@/components/chat/workspace";
import { Results } from "@/components/dashboard/results";
import { parseView } from "@/lib/view";
import { chatMode } from "@/server/ai/model";

export const metadata: Metadata = { title: "Cari buyer" };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<Shell />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

const Shell = () => (
  <div className="min-h-dvh bg-midnight px-4 pt-4 text-kertas sm:px-8 sm:pt-6">
    <Logo className="w-29 sm:w-34" />
  </div>
);

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const view = parseView(await searchParams);
  return (
    <Workspace mode={chatMode()} hasResult={view !== null}>
      {view ? (
        <Results view={view} />
      ) : (
        <div className="grid h-full place-content-center justify-items-center gap-6 p-8 text-center text-soft">
          <BigK className="w-24 text-pasir" />
          <p>Hasilnya akan muncul di sini.</p>
        </div>
      )}
    </Workspace>
  );
}
