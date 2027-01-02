"use client";

import Link from "next/link";
import Markdown from "react-markdown";
import { Trail } from "@/components/brand/trail";
import type { ChatMessage } from "@/lib/chat";
import { formatHs, formatNumber } from "@/lib/format";
import { productOf, viewHref, type View } from "@/lib/view";
import { useChatSession } from "./chat-provider";

type Part = ChatMessage["parts"][number];

export function Message({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <p className="mt-6 ml-auto w-fit max-w-[88%] rounded-card rounded-br-[0.3rem] bg-midnight-soft px-4 py-2.5 font-medium break-words whitespace-pre-wrap first:mt-0">
        {message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-3">
      {joinText(message.parts).map((part, i) => (
        <MessagePart key={i} part={part} />
      ))}
      <Sources parts={message.parts} />
    </div>
  );
}

/** Claude memecah kalimat yang punya kutipan menjadi beberapa bagian. Gabungkan lagi supaya tetap satu paragraf. */
function joinText(parts: Part[]): Part[] {
  const joined: Part[] = [];
  for (const part of parts) {
    const previous = joined.at(-1);
    if (part.type === "text" && previous?.type === "text") {
      joined[joined.length - 1] = { ...previous, text: previous.text + part.text };
    } else {
      joined.push(part);
    }
  }
  return joined;
}

function MessagePart({ part }: { part: Part }) {
  switch (part.type) {
    case "text":
      return part.text.trim() ? (
        <div className="space-y-2 break-words [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
          <Markdown
            allowedElements={["p", "strong", "em", "ul", "ol", "li", "a", "code", "br"]}
            unwrapDisallowed
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noreferrer">
                  {children}
                </a>
              ),
            }}
          >
            {part.text}
          </Markdown>
        </div>
      ) : null;
    case "tool-searchHsCodes":
      return <Step part={part} running="Mencari kode HS" done={`Kode HS dicari: ${part.input?.keywords?.join(", ") ?? ""}`} />;
    case "tool-web_search":
      return <Step part={part} running="Mencari di web" done={`Dicari di web: ${part.input?.query ?? ""}`} />;
    case "tool-showImporters":
      return (
        <Step
          part={part}
          running={`Mengambil importir ${formatHs(part.input?.hs6 ?? "")} dari HMRC`}
          done={
            part.output && (
              <ResultLink view={part.output.view}>
                {formatNumber(part.output.shown)} importir{part.output.view.onlyRegular && " rutin"}{" "}
                {productOf(part.output.view).inSentence}
                {part.output.view.search && `, “${part.output.view.search}”`}
              </ResultLink>
            )
          }
        />
      );
    case "tool-showMarkets":
      return (
        <Step
          part={part}
          running={`Mengambil nilai pasar ${formatHs(part.input?.hs6 ?? "")} dari UN Comtrade`}
          done={
            part.output && (
              <ResultLink view={part.output.view}>Nilai pasar {productOf(part.output.view).inSentence}</ResultLink>
            )
          }
        />
      );
    default:
      return null;
  }
}

/** Satu langkah AI: jalur titik selama berjalan, satu titik penuh setelah selesai. */
export function Step({
  part,
  running,
  done,
}: {
  part?: { state: string };
  running: string;
  done?: React.ReactNode;
}) {
  const failed = part?.state === "output-error";
  const finished = part?.state === "output-available";
  return (
    <p className="flex items-center gap-3 text-[0.9375rem]">
      {failed || finished ? (
        <span
          aria-hidden
          className={`size-2.5 shrink-0 rounded-full ${failed ? "border-2 border-coral-soft" : "bg-kertas"}`}
        />
      ) : (
        <Trail />
      )}
      <span className="min-w-0 break-words">{failed ? "Datanya belum bisa diambil" : finished ? done : `${running}…`}</span>
    </p>
  );
}

function ResultLink({ view, children }: { view: View; children: React.ReactNode }) {
  const { setPane } = useChatSession();
  return (
    <Link href={viewHref(view)} scroll={false} className="font-bold" onClick={() => setPane("result")}>
      {children}
    </Link>
  );
}

/** Halaman web yang dikutip AI. Wajib tampil kalau AI memakai pencarian web. */
function Sources({ parts }: { parts: Part[] }) {
  const cited = parts
    .flatMap((part) => (part.type === "text" ? (part.citations ?? []) : []))
    .flatMap(({ source }) => (source.sourceType === "url" ? [source] : []));
  const sources = [...new Map(cited.map((source) => [source.url, source])).values()];
  if (sources.length === 0) return null;
  return (
    <div className="text-sm">
      <p className="font-medium">Sumber</p>
      <ul className="mt-1 space-y-1">
        {sources.map(({ url, title }) => (
          <li key={url} className="break-words">
            <a href={url} target="_blank" rel="noreferrer">
              {title || new URL(url).host}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
