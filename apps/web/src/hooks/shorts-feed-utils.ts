import { mapVideoItem } from "../lib/mappers";
import type {
  HomeRecommendationsResponse,
  SearchPageResponse,
  SubscriptionFeedPage,
  VideoItem,
} from "../types/api";
import type { VideoStream } from "../types/stream";

function isLikelyShort(stream: VideoStream): boolean {
  if (stream.id.includes("/shorts/")) return true;
  if (stream.isShortFormContent) return true;
  const normalizedType = stream.streamType?.toLowerCase() ?? "";
  if (normalizedType.includes("short")) return true;
  return stream.duration === 0 || (stream.duration > 0 && stream.duration <= 180);
}

export function parseNextPage(nextpage: string | null): number | undefined {
  if (nextpage === null) return undefined;
  const parsed = Number(nextpage);
  return Number.isFinite(parsed) ? parsed : undefined;
}

// Channels take turns inside each page only: mixing the pages together would move the Shorts already on screen when
// the next page arrives.
const shortsOfPage = (items: VideoItem[]): VideoStream[] =>
  interleaveByChannel(items.map(mapVideoItem).filter(isLikelyShort));

export function fromRecommendations(
  pages: HomeRecommendationsResponse[] | undefined,
): VideoStream[] {
  return (pages ?? []).flatMap((page) => shortsOfPage(page.items));
}

export function fromSubscriptions(pages: SubscriptionFeedPage[] | undefined): VideoStream[] {
  return (pages ?? []).flatMap((page) => shortsOfPage(page.videos));
}

export function fromDiscovery(pages: SearchPageResponse[] | undefined): VideoStream[] {
  return (pages ?? []).flatMap((page) => shortsOfPage(page.items));
}

export function dedupeShorts(streams: VideoStream[]): VideoStream[] {
  const seen = new Set<string>();
  return streams.filter((stream) => {
    if (seen.has(stream.id)) return false;
    seen.add(stream.id);
    return true;
  });
}

function interleaveByChannel(streams: VideoStream[]): VideoStream[] {
  const groups = new Map<string, VideoStream[]>();
  const order: string[] = [];
  for (const stream of streams) {
    const key = stream.channelUrl ?? `__${stream.id}`;
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(stream);
      continue;
    }
    groups.set(key, [stream]);
    order.push(key);
  }

  const out: VideoStream[] = [];
  let progress = true;
  while (progress) {
    progress = false;
    for (const key of order) {
      const bucket = groups.get(key);
      if (!bucket || bucket.length === 0) continue;
      const next = bucket.shift();
      if (!next) continue;
      out.push(next);
      progress = true;
    }
  }
  return out;
}

const SUBSCRIPTION_PLACES = [3, 7];

// Two Shorts of followed channels join the first recommendations, at places that the next pages do not change.
export function blendRecommendationsWithSubscriptions(
  recommendations: VideoStream[],
  subscriptions: VideoStream[],
): VideoStream[] {
  if (recommendations.length === 0) return subscriptions;
  const near = new Set(recommendations.slice(0, 8).map((stream) => stream.id));
  const blended = [...recommendations];
  subscriptions
    .filter((stream) => !near.has(stream.id))
    .slice(0, SUBSCRIPTION_PLACES.length)
    .forEach((stream, index) => {
      blended.splice(SUBSCRIPTION_PLACES[index], 0, stream);
    });
  return blended;
}
