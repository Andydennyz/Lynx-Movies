import { Star } from "lucide-react";
import { cn } from "@/lib/utils.ts";
import type { ContentType } from "@/services/api/types.ts";
import { TYPE_LABELS } from "./format.ts";

export function RatingBadge({ rating, className }: { rating?: number; className?: string }) {
  if (rating === undefined) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-sm",
        className,
      )}
      aria-label={`Rated ${rating.toFixed(1)} out of 10`}
    >
      <Star className="size-3 fill-current" />
      {rating.toFixed(1)}
    </span>
  );
}

export function TypeBadge({ type, className }: { type: ContentType; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm",
        type === "anime"
          ? "bg-fuchsia-500/25 text-fuchsia-200"
          : "bg-white/12 text-white/85",
        className,
      )}
    >
      {TYPE_LABELS[type]}
    </span>
  );
}

export function NewBadge() {
  return (
    <span className="rounded-md bg-cyan-400 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
      New
    </span>
  );
}
