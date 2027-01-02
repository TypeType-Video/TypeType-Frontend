import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { searchCategoryFilter } from "../lib/default-search-category";
import type { ServiceId } from "../types/user";
import { useCurrentSettings } from "./use-current-settings";
import { searchFiltersQueryOptions } from "./use-search-filters";

/** Opens the results of a new search in the category the viewer chose in the settings. */
export function useOpenSearch() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const category = useCurrentSettings().settings.defaultSearchCategory;

  return useCallback(
    async (q: string, service: ServiceId) => {
      const filters =
        category === "all"
          ? null
          : await queryClient.fetchQuery(searchFiltersQueryOptions(service)).catch(() => null);
      const contentFilter = filters ? searchCategoryFilter(filters, category) : undefined;
      navigate({ to: "/search", search: { q, service, ...(contentFilter && { contentFilter }) } });
    },
    [category, navigate, queryClient],
  );
}

/** Asks for the categories of a service while the viewer types, so the search opens without waiting for them. */
export function usePreparedSearch(service: ServiceId, enabled: boolean) {
  const queryClient = useQueryClient();
  const needed = useCurrentSettings().settings.defaultSearchCategory !== "all";
  useEffect(() => {
    if (enabled && needed) void queryClient.prefetchQuery(searchFiltersQueryOptions(service));
  }, [enabled, needed, queryClient, service]);
}
