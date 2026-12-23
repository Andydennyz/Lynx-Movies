import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet.tsx";
import { cn } from "@/lib/utils.ts";
import type { BrowseFilters, ContentType, SortKey } from "@/services/api/types.ts";
import { countAdvancedFilters, SORT_OPTIONS, TYPE_OPTIONS } from "../_lib/filters.ts";
import FiltersPanel from "./filters-panel.tsx";
import SearchField from "./search-field.tsx";

type Props = {
  filters: BrowseFilters;
  lockedType?: ContentType;
  onChange: (patch: Partial<BrowseFilters>) => void;
};

function TypeTabs({ filters, onChange }: Pick<Props, "filters" | "onChange">) {
  return (
    <div role="group" aria-label="Content type" className="flex gap-1 rounded-xl bg-white/[0.04] p-1 ring-1 ring-white/8">
      {TYPE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={filters.type === option.value}
          onClick={() => onChange({ type: option.value, status: option.value === "anime" ? filters.status : "any" })}
          className={cn(
            "cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            filters.type === option.value
              ? "bg-primary text-primary-foreground shadow"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Search box, type tabs, sort and the advanced-filters drawer. */
export default function BrowseToolbar({ filters, lockedType, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const advancedCount = countAdvancedFilters(filters);
  const showStatus = (lockedType ?? filters.type) === "anime";

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
      <SearchField value={filters.q} onCommit={(q) => onChange({ q })} />
      {!lockedType && <TypeTabs filters={filters} onChange={onChange} />}

      <div className="flex items-center gap-2 md:ml-auto">
        <Select value={filters.sort} onValueChange={(sort) => onChange({ sort: sort as SortKey })}>
          <SelectTrigger className="h-10 w-[170px] rounded-xl bg-white/[0.04]" aria-label="Sort by">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="secondary" className="h-10 gap-2 rounded-xl" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" />
          Filters
          {advancedCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {advancedCount}
            </span>
          )}
        </Button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow down the titles you see.</SheetDescription>
          </SheetHeader>
          <FiltersPanel
            filters={filters}
            showStatus={showStatus}
            onApply={onChange}
            onClose={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
