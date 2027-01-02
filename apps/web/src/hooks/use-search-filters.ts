import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchSearchFilters } from "../lib/api-discovery";

export function searchFiltersQueryOptions(service: number, contentFilter?: string) {
  return queryOptions({
    queryKey: ["search-filters", service, contentFilter ?? ""],
    queryFn: ({ signal }) => fetchSearchFilters(service, contentFilter, signal),
    staleTime: 60 * 60 * 1000,
  });
}

export function useSearchFilters(service: number, contentFilter?: string) {
  return useQuery({
    ...searchFiltersQueryOptions(service, contentFilter),
    // Choosing a kind of result asks for its own filters: the bar stays until they arrive.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === service ? previous : undefined,
  });
}
