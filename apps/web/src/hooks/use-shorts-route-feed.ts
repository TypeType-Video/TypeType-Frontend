import { useEffect, useMemo, useRef, useState } from "react";
import { addShortsRouteEntry, mergeShortsRouteEntries } from "../lib/shorts-route";
import type { VideoStream } from "../types/stream";

export function useShortsRouteFeed(feed: VideoStream[], targetUrl: string | undefined) {
  const [routeEntries, setRouteEntries] = useState(() => addShortsRouteEntry([], [], targetUrl));
  const feedRef = useRef(feed);
  feedRef.current = feed;

  useEffect(() => {
    setRouteEntries((current) => addShortsRouteEntry(current, feedRef.current, targetUrl));
  }, [targetUrl]);

  return useMemo(() => mergeShortsRouteEntries(routeEntries, feed), [routeEntries, feed]);
}
