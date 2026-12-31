import { createContext } from "react";

export const TwitchQualityContext = createContext<((quality: string) => void) | null>(null);

// Video.js assigns fresh rendition IDs when a playlist reloads. Keep the chosen height, not the ID.
export function twitchQualityChoice(
  value: string,
  renditions: readonly { id: string; height?: number }[],
): string | undefined {
  if (value === "auto") return "auto";
  const height = renditions.find((rendition) => rendition.id === value)?.height;
  return height ? `${height}p` : undefined;
}
