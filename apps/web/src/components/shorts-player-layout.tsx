import { useInterfaceLocale } from "../hooks/use-interface-locale";
import { PLAYBACK_RATES } from "../lib/playback-rates";
import { playerLayoutTranslations } from "../lib/player-layout-translations";
import { DefaultVideoLayout, defaultLayoutIcons, Gesture } from "../lib/vidstack";
import { AudioTrackSelector } from "./audio-track-selector";
import { FormatSelector } from "./format-selector";
import { QualitySelector } from "./quality-selector";

type Props = {
  sabr: boolean;
  originalAudioLocale?: string | null;
};

// Only the captions, the settings and the fullscreen of the classic layout stay; the Shorts controls draw the rest.
export function ShortsPlayerLayout({ sabr, originalAudioLocale }: Props) {
  const { locale } = useInterfaceLocale();

  return (
    <>
      <Gesture className="vds-gesture shorts-gesture" event="pointerup" action="toggle:paused" />
      <DefaultVideoLayout
        className="typetype-shorts-layout"
        icons={defaultLayoutIcons}
        playbackRates={PLAYBACK_RATES}
        smallLayoutWhen={false}
        translations={playerLayoutTranslations(locale)}
        noGestures
        noModal
        menuContainer="body"
        menuGroup="bottom"
        slots={{
          settingsMenuItemsStart: (
            <>
              <AudioTrackSelector originalLocale={originalAudioLocale} sabr={sabr} />
              <QualitySelector />
              <FormatSelector />
            </>
          ),
          playButton: null,
          muteButton: null,
          volumeSlider: null,
          currentTime: null,
          timeDivider: null,
          endTime: null,
          timeSlider: null,
          title: null,
          chapterTitle: null,
          airPlayButton: null,
          googleCastButton: null,
        }}
      />
    </>
  );
}
