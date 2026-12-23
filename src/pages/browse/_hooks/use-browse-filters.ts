import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { BrowseFilters, ContentType } from "@/services/api/types.ts";
import { parseFilters, serializeFilters } from "../_lib/filters.ts";

/** Filter state stored in the URL, so views are shareable and survive refresh. */
export function useBrowseFilters(lockedType?: ContentType) {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params, lockedType), [params, lockedType]);

  const update = useCallback(
    (patch: Partial<BrowseFilters>) => {
      setParams(serializeFilters({ ...filters, ...patch }, lockedType), { replace: true });
    },
    [filters, lockedType, setParams],
  );

  const reset = useCallback(() => {
    setParams(new URLSearchParams(), { replace: true });
  }, [setParams]);

  return { filters, update, reset };
}
