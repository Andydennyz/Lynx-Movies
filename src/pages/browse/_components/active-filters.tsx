import { X } from "lucide-react";
import type { BrowseFilters } from "@/services/api/types.ts";

type Props = {
  filters: BrowseFilters;
  onChange: (patch: Partial<BrowseFilters>) => void;
  onReset: () => void;
};

type Pill = { key: string; label: string; clear: Partial<BrowseFilters> };

function buildPills(filters: BrowseFilters): Pill[] {
  const pills: Pill[] = filters.genres.map((genre) => ({
    key: `genre-${genre}`,
    label: genre,
    clear: { genres: filters.genres.filter((g) => g !== genre) },
  }));
  if (filters.minRating > 0) {
    pills.push({ key: "rating", label: `Rating ${filters.minRating}+`, clear: { minRating: 0 } });
  }
  if (filters.yearFrom !== undefined || filters.yearTo !== undefined) {
    pills.push({
      key: "year",
      label: `${filters.yearFrom ?? "Any"} - ${filters.yearTo ?? "Any"}`,
      clear: { yearFrom: undefined, yearTo: undefined },
    });
  }
  if (filters.status !== "any") {
    pills.push({ key: "status", label: `Status: ${filters.status}`, clear: { status: "any" } });
  }
  return pills;
}

/** Removable chips for every active advanced filter. */
export default function ActiveFilters({ filters, onChange, onReset }: Props) {
  const pills = buildPills(filters);
  if (pills.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {pills.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={() => onChange(pill.clear)}
          aria-label={`Remove filter ${pill.label}`}
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium ring-1 ring-primary/40 transition hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {pill.label}
          <X className="size-3" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="cursor-pointer px-2 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
