import { useCallback, useRef, useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { useInstance } from "../hooks/use-instance";
import { useSettings } from "../hooks/use-settings";
import { useShortsFeed } from "../hooks/use-shorts-feed";
import { useShortsPrefetch } from "../hooks/use-shorts-prefetch";
import { useShortsRouteFeed } from "../hooks/use-shorts-route-feed";
import { useShortsRouteSync } from "../hooks/use-shorts-route-sync";
import { useShortsScroll } from "../hooks/use-shorts-scroll";
import { useVolumeSync } from "../hooks/use-volume-sync";
import { shortsRouteKey } from "../lib/shorts-route";
import { ShortsCommentsPanel } from "./shorts-comments-panel";
import { ShortsEmpty } from "./shorts-empty";
import { ShortsNavigation } from "./shorts-navigation";
import { ShortsSkeleton } from "./shorts-skeleton";
import { ShortsSlide } from "./shorts-slide";

type Props = {
  targetUrl?: string;
};

export function ShortsPlayerShell({ targetUrl }: Props) {
  const feed = useShortsFeed();
  const shorts = useShortsRouteFeed(feed.shorts, targetUrl);
  const { authReady, isAuthed } = useAuth();
  const { isPending: instancePending } = useInstance();
  const { settings, update, settingsReady } = useSettings();
  const scroller = useRef<HTMLDivElement>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const closeComments = useCallback(() => setCommentsOpen(false), []);
  const streamEnabled = authReady && !instancePending && (!isAuthed || settingsReady);
  const onVolumeChange = useVolumeSync(update.mutate, settings);

  const { index, leaving, moveBy, moveTo } = useShortsScroll({
    scroller,
    count: shorts.length,
    loadMore: () => {
      if (feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage();
    },
  });
  const active = shorts[index];

  useShortsPrefetch(
    shorts.map((item) => item.id),
    index,
    isAuthed,
    streamEnabled,
  );
  const settled = leaving === null;
  useShortsRouteSync({ targetUrl, shorts, index, settled, moveTo });

  if (!active) return feed.isLoading ? <ShortsSkeleton /> : <ShortsEmpty />;

  return (
    <section className="shorts-viewport">
      <div className="shorts-stage">
        <div ref={scroller} className="shorts-list">
          {shorts.map((short, position) => (
            <div key={shortsRouteKey(short.id)} data-shorts-slide="" className="shorts-slide">
              {((position >= index - 1 && position <= index + 2) || position === leaving) && (
                <ShortsSlide
                  short={short}
                  active={position === index}
                  mounted={position === index || position === leaving}
                  streamEnabled={streamEnabled}
                  authenticated={isAuthed}
                  settings={settings}
                  settingsReady={settingsReady}
                  commentsOpen={commentsOpen}
                  onToggleComments={
                    settings.hideComments ? undefined : () => setCommentsOpen((open) => !open)
                  }
                  onNext={() => moveBy(1)}
                  onVolumeChange={onVolumeChange}
                />
              )}
            </div>
          ))}
        </div>
        <ShortsNavigation
          onPrev={() => moveBy(-1)}
          onNext={() => moveBy(1)}
          hasPrev={index > 0}
          hasNext={index < shorts.length - 1 || feed.hasNextPage}
        />
      </div>
      {!settings.hideComments && (
        <ShortsCommentsPanel
          videoUrl={settled ? active.id : null}
          open={commentsOpen}
          onClose={closeComments}
        />
      )}
    </section>
  );
}
