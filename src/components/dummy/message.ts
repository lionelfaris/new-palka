import { prospectById, productOf, type Prospect } from "./data";

// Draf pesan untuk tampilan dummy, mengikuti SPEC.md bagian 13.4: satu alasan, satu ajakan, identitas pengirim,
// dan cara menolak. Yang belum diketahui ditulis dalam kurung siku, tidak pernah ditebak.

export type Lang = "en" | "nl";
export const LANGS: readonly { code: Lang; label: string }[] = [
  { code: "en", label: "Inggris" },
  { code: "nl", label: "Belanda" },
];

/** Aturan email penawaran dari SPEC.md bagian 18.4. Arab Saudi belum diteliti, jadi drafnya belum dibuka. */
export const COUNTRY_NOTICE: Record<Prospect["country"], string | null> = {
  GB: "Di Inggris, email penawaran boleh dikirim ke badan usaha tanpa izin dulu, asal identitas Anda jelas dan ada cara menolak. Usaha perorangan tidak termasuk.",
  NL: "Di Belanda, email penawaran boleh dikirim ke alamat perusahaan yang dipublikasikan, asal ada cara menolak.",
  SA: null,
};

type Reason = { label: string; sentence: Record<Lang, string> };

/** Alasan menghubungi, diambil dari buktinya. Catatan bea cukai tidak pernah disebut, supaya tidak terasa mengawasi. */
export function reasonsFor(prospect: Prospect): Reason[] {
  const { name, hs6, months, evidence, scoreParts } = prospect;
  const { english, dutch } = productOf(hs6);
  const reasons: Reason[] = [];

  const quote = evidence.find((item) => item.quote)?.quote;
  if (quote) {
    const you = quote.replace(/^We /, "you ").replace(/\bour\b/g, "your");
    reasons.push({
      label: "Tulisan di situsnya",
      sentence: {
        en: `I saw on your website that ${you}`,
        nl: `Op uw website las ik dat ${name} met ${dutch} werkt.`,
      },
    });
  }
  const recorded = months?.replaceAll("0", "").length ?? 0;
  if (recorded > 0) {
    const regular = recorded >= 3;
    reasons.push({
      label: regular ? "Rutin membeli produk ini" : "Pernah membeli produk ini",
      sentence: {
        en: `I understand that ${name} ${regular ? "regularly buys" : "has bought"} ${english} for the UK market.`,
        nl: `Ik begrijp dat ${name} ${regular ? `regelmatig ${dutch} inkoopt` : `eerder ${dutch} heeft ingekocht`}.`,
      },
    });
  }
  if (evidence.some((item) => item.type === "trade_show")) {
    reasons.push({
      label: "Ikut pameran Mei 2026",
      sentence: {
        en: `I saw that ${name} took part in a trade fair in May 2026.`,
        nl: `Ik zag dat ${name} in mei 2026 op een vakbeurs stond.`,
      },
    });
  }
  if (scoreParts.indonesia > 0) {
    reasons.push({
      label: "Sudah kenal barang Indonesia",
      sentence: {
        en: "I noticed that you already work with products from Indonesia.",
        nl: "Ik zag dat u al met producten uit Indonesië werkt.",
      },
    });
  }
  return reasons;
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

export function writeMessage(prospect: Prospect, reason: Reason, lang: Lang): { subject: string; body: string } {
  const { english, dutch } = productOf(prospect.hs6);
  if (lang === "nl") {
    return {
      subject: `${capital(dutch)} uit Indonesië`,
      body: `Geachte [Nama buyer],

${reason.sentence.nl}

Wij leveren ${dutch} uit [kota asal], Indonesië. We kunnen [kapasitas] per maand leveren, met een minimale bestelling van [pesanan minimum]. Ik stuur u graag onze specificaties, zodat u ze kunt vergelijken met wat u nu inkoopt.

Mag ik u een prijs sturen voor de hoeveelheid die u gewoonlijk bestelt? Laat me dan weten welke verpakking u nodig heeft en welke haven uw voorkeur heeft.

Met vriendelijke groet,
[Nama Anda]
[Nama perusahaan], [kota asal], Indonesië
[Kontak Anda]

Is dit niet relevant voor u? Antwoord dan met "nee", dan schrijf ik u niet opnieuw.`,
    };
  }
  return {
    subject: `${capital(english)} from Indonesia`,
    body: `Dear [Nama buyer],

${reason.sentence.en}

We supply ${english} from [kota asal], Indonesia. We can ship [kapasitas] per month, with a minimum order of [pesanan minimum]. I would be glad to send our specifications, so you can compare them with what you buy today.

May I send you a price for the quantity you usually order? If so, please tell me which packaging you need and which port you prefer.

Kind regards,
[Nama Anda]
[Nama perusahaan], [kota asal], Indonesia
[Kontak Anda]

If this is not relevant to you, please reply "no" and I will not write again.`,
  };
}

/** Kunci untuk menyimpan draf yang diubah. */
export const draftKey = (id: string, reason: number, lang: Lang) => `${id}/${reason}/${lang}`;

export const canWriteTo = (id: string) => COUNTRY_NOTICE[prospectById(id).country] !== null;
