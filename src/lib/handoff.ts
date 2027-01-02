// Pertanyaan dari halaman depan, dibawa ke layar obrolan. Sengaja tidak lewat URL: tautan yang dibagikan
// tidak boleh langsung memanggil AI atas nama orang yang membukanya.
let question: string | null = null;

export function leaveQuestion(text: string) {
  question = text;
}

/** Mengambil pertanyaannya sekali saja. */
export function takeQuestion(): string | null {
  const taken = question;
  question = null;
  return taken;
}
