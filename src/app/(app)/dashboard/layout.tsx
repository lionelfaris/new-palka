import { ChatProvider } from "@/components/chat/chat-provider";

// Di layout, supaya isi obrolan tetap ada saat hasil di sebelahnya berganti.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <ChatProvider>{children}</ChatProvider>;
}
