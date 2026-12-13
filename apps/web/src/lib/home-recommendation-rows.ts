import type { HomeRecommendationRow } from "../types/recommender";

// Signals sends its own row of videos in progress; the "Continue watching" setting hides it like the web's own block.
export function visibleHomeRows(
  rows: HomeRecommendationRow[],
  hideContinueWatching: boolean,
): HomeRecommendationRow[] {
  return hideContinueWatching ? rows.filter((row) => row.reason !== "continue") : rows;
}

const SEEN_REASONS = new Set(["continue", "watch_again"]);

// The one grid drops the row titles: without its own label, a video already watched looks like a new suggestion.
export function seenVideoLabels(rows: HomeRecommendationRow[]): Map<string, string> {
  const seen = rows.filter((row) => SEEN_REASONS.has(row.reason));
  return new Map(seen.flatMap((row) => row.videoUrls.map((url) => [url, row.title] as const)));
}
