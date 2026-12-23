import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useGenres } from "@/hooks/use-collection.ts";
import { cn } from "@/lib/utils.ts";
import type { BrowseFilters, StatusFilter } from "@/services/api/types.ts";
import { isYearRangeInvalid, RATING_OPTIONS } from "../_lib/filters.ts";

type Props = {
  filters: BrowseFilters;
  /** Anime-only option; hidden for other types. */
  showStatus: boolean;
  onApply: (patch: Partial<BrowseFilters>) => void;
  onClose: () => void;
};

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-primary/20 text-foreground ring-primary/60"
          : "bg-white/[0.04] text-muted-foreground ring-white/8 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function parseYearInput(value: string): number | undefined {
  const year = Number(value);
  return value !== "" && Number.isInteger(year) ? year : undefined;
}

/** Draft-based filter editor: nothing changes until the user applies. */
export default function FiltersPanel({ filters, showStatus, onApply, onClose }: Props) {
  const { data: allGenres, isPending, isError } = useGenres();
  const [draft, setDraft] = useState<BrowseFilters>(filters);
  const invalidYears = isYearRangeInvalid(draft);

  const toggleGenre = (genre: string) =>
    setDraft((d) => ({
      ...d,
      genres: d.genres.includes(genre) ? d.genres.filter((g) => g !== genre) : [...d.genres, genre],
    }));

  const apply = () => {
    onApply({
      genres: draft.genres,
      minRating: draft.minRating,
      yearFrom: draft.yearFrom,
      yearTo: draft.yearTo,
      status: showStatus ? draft.status : "any",
    });
    onClose();
  };

  const clear = () =>
    setDraft((d) => ({
      ...d,
      genres: [],
      minRating: 0,
      yearFrom: undefined,
      yearTo: undefined,
      status: "any",
    }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-4 pb-4">
        <section className="space-y-3" aria-labelledby="filter-genres">
          <h3 id="filter-genres" className="text-sm font-semibold">
            Genres <span className="font-normal text-muted-foreground">(must match all)</span>
          </h3>
          {isPending ? (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-20 rounded-lg" />
              ))}
            </div>
          ) : isError || allGenres.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Genres are not available from the current data source.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {allGenres.map((genre) => (
                <Chip key={genre} active={draft.genres.includes(genre)} onClick={() => toggleGenre(genre)}>
                  {genre}
                </Chip>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3" aria-labelledby="filter-rating">
          <h3 id="filter-rating" className="text-sm font-semibold">
            Minimum rating
          </h3>
          <div className="flex flex-wrap gap-2">
            {RATING_OPTIONS.map((rating) => (
              <Chip
                key={rating}
                active={draft.minRating === rating}
                onClick={() => setDraft((d) => ({ ...d, minRating: rating }))}
              >
                {rating === 0 ? "Any" : `${rating}+`}
              </Chip>
            ))}
          </div>
        </section>

        <section className="space-y-3" aria-labelledby="filter-year">
          <h3 id="filter-year" className="text-sm font-semibold">
            Release year
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="year-from" className="text-xs text-muted-foreground">
                From
              </Label>
              <Input
                id="year-from"
                type="number"
                inputMode="numeric"
                placeholder="1990"
                value={draft.yearFrom ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, yearFrom: parseYearInput(e.target.value) }))}
                aria-invalid={invalidYears}
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="year-to" className="text-xs text-muted-foreground">
                To
              </Label>
              <Input
                id="year-to"
                type="number"
                inputMode="numeric"
                placeholder="2026"
                value={draft.yearTo ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, yearTo: parseYearInput(e.target.value) }))}
                aria-invalid={invalidYears}
              />
            </div>
          </div>
          {invalidYears && (
            <p role="alert" className="text-sm text-destructive">
              The start year must not be after the end year.
            </p>
          )}
        </section>

        {showStatus && (
          <section className="space-y-3" aria-labelledby="filter-status">
            <h3 id="filter-status" className="text-sm font-semibold">
              Anime status
            </h3>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((option) => (
                <Chip
                  key={option.value}
                  active={draft.status === option.value}
                  onClick={() => setDraft((d) => ({ ...d, status: option.value }))}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="flex gap-2 border-t border-white/8 p-4">
        <Button variant="ghost" className="flex-1" onClick={clear}>
          Clear all
        </Button>
        <Button className="flex-1" onClick={apply} disabled={invalidYears}>
          Apply filters
        </Button>
      </div>
    </div>
  );
}
