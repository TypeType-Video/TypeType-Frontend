import { useMemo } from "react";
import { useCurrentSettings } from "../hooks/use-current-settings";
import { useDrawnCards } from "../hooks/use-growing-count";
import { useLatestValue } from "../hooks/use-latest-value";
import { useVideoProgressMap } from "../hooks/use-progress";
import { videoGridClassName } from "../lib/layout-preferences";
import { videoProgressUrl } from "../lib/video-progress";
import type { VideoStream } from "../types/stream";
import type { ProgressItem } from "../types/user";
import { SelectableCardOverlay } from "./selectable-card-overlay";
import { VideoCard } from "./video-card";
import { VideoCardSkeleton } from "./video-card-skeleton";

type VideoGridSelection = {
  selected: ReadonlySet<string>;
  onToggle: (stream: VideoStream) => void;
  canSelect: (stream: VideoStream) => boolean;
};

type VideoGridProps = {
  streams: VideoStream[];
  listId?: string;
  selection?: VideoGridSelection;
  progressByUrl?: Map<string, ProgressItem>;
};

const NO_STREAMS: VideoStream[] = [];

export function VideoGrid({
  streams,
  listId,
  selection,
  progressByUrl: knownProgress,
}: VideoGridProps) {
  const { settings } = useCurrentSettings();
  const unique = useMemo(() => {
    const seen = new Set<string>();
    const result: VideoStream[] = [];
    for (const stream of streams) {
      if (seen.has(stream.id)) continue;
      seen.add(stream.id);
      result.push(stream);
    }
    return result;
  }, [streams]);
  const related = useLatestValue(unique);
  const drawn = useDrawnCards(unique.length);
  const fetchedProgress = useVideoProgressMap(knownProgress ? NO_STREAMS : unique);
  const progressByUrl = knownProgress ?? fetchedProgress;
  return (
    <div className={videoGridClassName(settings.videoGridColumns)}>
      {unique.slice(0, drawn).map((stream, index) => (
        <div
          key={stream.id}
          className="relative animate-card-pop-in"
          style={{ animationDelay: `${Math.min(index * 45, 270)}ms` }}
        >
          <VideoCard
            stream={stream}
            listId={listId}
            related={related}
            progressMs={progressByUrl.get(videoProgressUrl(stream))?.position}
          />
          {selection && (
            <SelectableCardOverlay
              title={stream.title}
              selected={selection.selected.has(stream.id)}
              disabled={!selection.canSelect(stream)}
              onToggle={() => selection.onToggle(stream)}
            />
          )}
        </div>
      ))}
      {unique.slice(drawn).map((stream) => (
        <VideoCardSkeleton key={stream.id} still />
      ))}
    </div>
  );
}
