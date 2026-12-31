import { formatDateTime } from "@/lib/format";
import { SOURCES } from "@/server/sources/registry";

/** Baris sumber dan lisensi. Wajib ada di setiap bagian yang memakai data resmi. */
export function SourceLine({ source, fetchedAt }: { source: keyof typeof SOURCES; fetchedAt: string }) {
  const { name, homepage, attribution, licenceUrl } = SOURCES[source];
  return (
    <p className="mt-4 max-w-prose text-sm text-ink-soft">
      Diambil dari <a href={homepage}>{name}</a> pada {formatDateTime(fetchedAt)}.{" "}
      <a href={licenceUrl} lang="en">
        {attribution}
      </a>
    </p>
  );
}
