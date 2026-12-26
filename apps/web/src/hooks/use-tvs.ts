import { useQuery } from "@tanstack/react-query";
import { fetchTvs } from "../lib/api-remote";
import { useAfterFirstFrame } from "./use-after-first-frame";
import { useAuth } from "./use-auth";

/** Read when the page opens and when the tab comes back, never on a timer: most accounts have no TV. */
export function useTvs(videoUrl: string) {
  const { authReady, isAuthed, isGuest, me } = useAuth();
  const videoStarted = useAfterFirstFrame(videoUrl);
  const profileId = me?.id ?? null;
  return useQuery({
    queryKey: ["remote-tvs", profileId],
    queryFn: ({ signal }) => fetchTvs(signal),
    enabled: authReady && isAuthed && !isGuest && profileId !== null && videoStarted,
    retry: false,
    refetchOnWindowFocus: true,
  });
}
