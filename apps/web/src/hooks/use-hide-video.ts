import { useQueryClient } from "@tanstack/react-query";
import { setVideoHidden } from "../lib/api-collections";
import { hideFromCache } from "../lib/hidden-video-cache";
import { SUBSCRIPTION_FEED_KEY } from "../lib/subscription-queries";
import { type HiddenVideo, useHiddenVideoStore } from "../stores/hidden-video-store";
import type { HiddenVideoPlace } from "../types/user";

export function useHideVideo() {
  const client = useQueryClient();
  const { show, fail, clear } = useHiddenVideoStore.getState();

  // Server counts the feed's pages without the hidden video: the loaded ones are read again, or the next would skip one.
  const refresh = (place: HiddenVideoPlace) =>
    client.invalidateQueries({
      queryKey: place === "continue" ? ["history"] : SUBSCRIPTION_FEED_KEY,
    });

  async function hide(place: HiddenVideoPlace, url: string) {
    const restore = hideFromCache(client, place, url);
    show({ url, place, restore });
    try {
      await setVideoHidden(url, place, true);
      await refresh(place);
    } catch {
      restore();
      fail();
    }
  }

  async function undo(video: HiddenVideo) {
    clear();
    video.restore();
    try {
      await setVideoHidden(video.url, video.place, false);
      await refresh(video.place);
    } catch {
      fail();
      await refresh(video.place);
    }
  }

  return { hide, undo };
}
