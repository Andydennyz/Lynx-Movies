import type { ContentDetails } from "@/services/api/types.ts";

type Row = { label: string; value: string };

function getRows(details: ContentDetails): Row[] {
  const rows: Row[] = [
    { label: "Directed by", value: details.directors.join(", ") },
    { label: "Studio", value: details.studio ?? "" },
    { label: "Cast", value: details.cast.join(", ") },
  ];
  return rows.filter((row) => row.value !== "");
}

/** Credits. Renders nothing at all when the data source supplied none. */
export default function CreditsSection({ details }: { details: ContentDetails }) {
  const rows = getRows(details);
  if (rows.length === 0) return null;

  return (
    <section className="space-y-4" aria-label="Credits">
      <h2 className="font-display text-xl font-semibold tracking-tight md:text-2xl">Credits</h2>
      <dl className="grid gap-x-8 gap-y-4 rounded-2xl bg-card/50 p-5 ring-1 ring-white/8 sm:grid-cols-[auto_1fr]">
        {rows.map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-sm">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
