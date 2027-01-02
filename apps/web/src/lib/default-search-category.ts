import type { SearchFiltersResponse } from "../types/api";

export const SEARCH_CATEGORIES = ["all", "videos", "channels", "playlists"] as const;

export type SearchCategory = (typeof SEARCH_CATEGORIES)[number];

/** The filter a service uses for this category; nothing when it has none, or already opens on it. */
export function searchCategoryFilter(
  filters: SearchFiltersResponse,
  category: SearchCategory,
): string | undefined {
  const option = filters.contentFilters.find(({ value }) => value.split("|").pop() === category);
  return option?.isDefault ? undefined : option?.value;
}
