import type { ChatMode } from "@/lib/chat";

export function ModeNote({ mode }: { mode: ChatMode }) {
  if (mode === "claude") return <Note>Dijawab AI (Claude). Angka yang jadi pegangan ada di tabel.</Note>;
  if (mode === "gemini") {
    return <Note>Dijawab AI (Gemini gratis). Google boleh memakai isi obrolan ini, jadi jangan tulis data rahasia.</Note>;
  }
  return (
    <>
      <Note>AI belum aktif. Untuk sementara, hanya kata kunci dari 7 produk yang dikenali.</Note>
      {process.env.NODE_ENV === "development" && (
        <details className="mt-1 text-sm">
          <summary className="cursor-pointer font-medium">Cara mengaktifkan AI</summary>
          <ol className="mt-2 list-decimal space-y-2 pl-5 [&_a]:break-words [&_code]:font-sans [&_code]:font-medium [&_code]:break-all">
            <li>
              Pilih salah satu kunci. Gratis: buat di{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                Google AI Studio
              </a>
              . Berbayar dan bisa mencari di web: buat di{" "}
              <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">
                Claude Console
              </a>
              , saldo awal minimal US$5.
            </li>
            <li>
              Buat file <code>.env.local</code> di folder proyek, lalu isi satu baris:{" "}
              <code>GOOGLE_GENERATIVE_AI_API_KEY=...</code> atau <code>ANTHROPIC_API_KEY=...</code>
            </li>
            <li>
              Hentikan <code>pnpm dev</code> dan jalankan lagi.
            </li>
          </ol>
        </details>
      )}
    </>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mt-2 text-sm text-ink-soft">{children}</p>;
