import type { SabrPlaybackRatePreference } from "../lib/sabr-playback-rate-preference";
import type { VideoJsSource } from "../lib/video-js-source";
import { LazyVideoJsVideoPlayer } from "./lazy-videojs-video-player";
import type { ShortsVideoPlayerProps } from "./shorts-video-player";
import { VideoJsShortsControls } from "./videojs-shorts-skin";
import { VideoJsTrackDefaults } from "./videojs-watch-defaults";

type Props = ShortsVideoPlayerProps & {
  source: VideoJsSource;
  playbackRate: SabrPlaybackRatePreference;
  onOriginalLanguageUnavailable: () => void;
};

export function VideoJsShortsPlayer(props: Props) {
  return (
    <LazyVideoJsVideoPlayer
      source={props.source}
      src={props.src ?? ""}
      sabrConfig={props.config}
      sabrPlaybackRatePreference={props.playbackRate}
      title={props.title}
      poster={props.poster}
      subtitles={props.subtitles}
      initialVolume={props.initialVolume}
      initialMuted={props.initialMuted}
      settingsReady={props.settingsReady}
      autoplay={props.autoplay ?? true}
      defaultPlaybackSpeed={props.defaultPlaybackSpeed}
      shorts
      className="shorts-video-player"
      mediaClassName="shorts-video-media"
      overlay={
        <>
          <VideoJsShortsControls />
          <VideoJsTrackDefaults
            audio={{
              forceOriginal: true,
              originalId: props.originalAudioTrackId,
              preferredId: props.preferredDefaultAudioTrackId,
              originalLocale: props.originalAudioLocale,
              preferredLanguage: props.defaultAudioLanguage,
            }}
            subtitlesEnabled={props.subtitlesEnabled ?? false}
            subtitleLanguage={props.defaultSubtitleLanguage}
            onOriginalLanguageUnavailable={props.onOriginalLanguageUnavailable}
          />
        </>
      }
      onVolumeChange={props.onVolumeChange}
      onError={props.onError}
      onEnded={props.onEnded}
    />
  );
}
