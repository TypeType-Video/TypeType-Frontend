import { selectQuality, usePlayer, useQualityOptions } from "@videojs/react";
import { useContext } from "react";
import { TwitchQualityContext, twitchQualityChoice } from "../lib/twitch-quality";
import { renditionLabel } from "../lib/video-js-quality-label";
import { isSourceRendition, qualityOptionsBestFirst } from "../lib/video-js-quality-order";
import { m } from "../paraglide/messages.js";

export function useVideoJsQualityMenu() {
  const remember = useContext(TwitchQualityContext);
  const quality = useQualityOptions({
    formatRendition: (rendition) =>
      isSourceRendition(rendition) ? m.player_quality_source() : renditionLabel(rendition),
  });
  const renditions = usePlayer(selectQuality)?.videoRenditionList ?? [];
  if (quality?.state.availability !== "available") return null;
  return {
    value: quality.value,
    options: qualityOptionsBestFirst(quality.options, renditions),
    onChange: (value: string) => {
      quality.setValue(value);
      if (!remember) return;
      const choice = twitchQualityChoice(value, renditions);
      if (choice) remember(choice);
    },
  };
}
