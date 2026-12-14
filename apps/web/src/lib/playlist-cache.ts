import type { QueryClient } from "@tanstack/react-query";
import type { PlaylistItem, PlaylistVideoItem } from "../types/user";

export const PLAYLISTS_KEY = ["playlists"];

type PendingVideo = Pick<PlaylistVideoItem, "url" | "title" | "thumbnail" | "duration"> &
  Partial<PlaylistVideoItem>;

export function reorderByUrl(videos: PlaylistVideoItem[], order: string[]): PlaylistVideoItem[] {
  const byUrl = new Map(videos.map((video) => [video.url, video]));
  return order
    .map((url) => byUrl.get(url))
    .filter((video): video is PlaylistVideoItem => video !== undefined)
    .map((video, index) => ({ ...video, position: index }));
}

// Shown until the server's copy arrives.
export function pendingVideo(video: PendingVideo, position: number): PlaylistVideoItem {
  return {
    id: video.url,
    position,
    channelName: "",
    channelUrl: "",
    channelAvatar: "",
    viewCount: 0,
    watchPosition: 0,
    watched: false,
    progressUpdatedAt: 0,
    ...video,
  };
}

// The list endpoint carries only each playlist's first video, so membership has to come from the
// detail cache ([...PLAYLISTS_KEY, id], shared with usePlaylist). Mutations update both so a check flips at once.
export function updateDetail(
  qc: QueryClient,
  playlistId: string,
  change: (videos: PlaylistVideoItem[]) => PlaylistVideoItem[],
) {
  const detailKey = [...PLAYLISTS_KEY, playlistId];
  const snapshot = qc.getQueryData<PlaylistItem>(detailKey);
  if (snapshot)
    qc.setQueryData<PlaylistItem>(detailKey, {
      ...snapshot,
      videos: change(snapshot.videos ?? []),
    });
  return { detailKey, detailSnapshot: snapshot };
}
