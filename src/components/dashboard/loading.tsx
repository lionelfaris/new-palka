export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="min-h-80 text-ink-soft">
      {children}
    </p>
  );
}
