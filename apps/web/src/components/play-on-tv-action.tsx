import { TvMinimalPlay } from "lucide-react";
import { useRef, useState } from "react";
import { useTvs } from "../hooks/use-tvs";
import { ApiError } from "../lib/api";
import { playOnTv, type RemoteTv } from "../lib/api-remote";
import { tvStartPosition } from "../lib/tv-start-position";
import { m } from "../paraglide/messages.js";
import { usePagePlayerStore } from "../stores/page-player-store";
import type { VideoStream } from "../types/stream";
import { TvPicker } from "./tv-picker";
import { WatchActionButton } from "./watch-action-button";

type Props = {
  stream: VideoStream;
  isLive: boolean;
  onResult: (label: string) => void;
};

export function PlayOnTvAction({ stream, isLive, onResult }: Props) {
  const { data: tvs = [], refetch } = useTvs(stream.id);
  const [choosing, setChoosing] = useState(false);
  const [sending, setSending] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  if (tvs.length === 0) return null;

  async function send(tv: RemoteTv) {
    setChoosing(false);
    setSending(true);
    const player = usePagePlayerStore.getState().player;
    const here = player?.videoUrl === stream.id ? player : null;
    const name = tv.name || m.tv_unnamed();
    try {
      const position = tvStartPosition(here?.positionMs() ?? 0, stream.duration, isLive);
      await playOnTv(tv.deviceId, stream.id, position);
      here?.pause();
      onResult(m.tv_playing_on({ name }));
    } catch (error) {
      const gone = error instanceof ApiError && error.status === 404;
      onResult(gone ? m.tv_gone({ name }) : m.tv_failed({ name }));
      void refetch();
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <WatchActionButton
        buttonRef={anchorRef}
        onClick={() => (tvs.length === 1 ? void send(tvs[0]) : setChoosing((open) => !open))}
        disabled={sending}
        active={choosing}
      >
        <TvMinimalPlay size={16} aria-hidden="true" />
        <span className="typetype-adaptive-label">{m.tv_play()}</span>
      </WatchActionButton>
      {choosing && (
        <TvPicker
          tvs={tvs}
          anchorEl={anchorRef.current}
          onChoose={(tv) => void send(tv)}
          onClose={() => setChoosing(false)}
        />
      )}
    </>
  );
}
