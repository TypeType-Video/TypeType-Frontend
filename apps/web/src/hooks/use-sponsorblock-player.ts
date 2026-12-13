import { type RefObject, useEffect } from "react";
import { useSponsorBlockEditorStore } from "../stores/sponsorblock-editor-store";

/** Lets the SponsorBlock panel read the position of the player above it, and seek in it. */
export function useSponsorBlockPlayer(
  videoUrl: string,
  seekRef: RefObject<((seconds: number) => void) | null>,
  positionReaderRef: RefObject<(() => number | null) | null>,
): void {
  const setPlayer = useSponsorBlockEditorStore((state) => state.setPlayer);
  useEffect(() => {
    setPlayer({
      videoUrl,
      positionMs: () => positionReaderRef.current?.() ?? 0,
      seek: (seconds) => seekRef.current?.(seconds),
    });
    return () => setPlayer(null);
  }, [videoUrl, seekRef, positionReaderRef, setPlayer]);
}
