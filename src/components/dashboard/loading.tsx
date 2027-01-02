import { Trail } from "@/components/brand/trail";

export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="grid min-h-80 content-start gap-4 pt-2 text-soft">
      <Trail />
      <p>{children}</p>
    </div>
  );
}
