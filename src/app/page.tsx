import { redirect } from "next/navigation";

/** Halaman ini hanya mengalihkan. Tanpa baris ini, Next.js menulis pesan error di terminal setiap kali dibuka. */
export const instant = false;

// Halaman depan dibuat di tugas B7. Sampai saat itu, langsung ke chat.
export default function HomePage() {
  redirect("/dashboard");
}
