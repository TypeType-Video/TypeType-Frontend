import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SponsorBlockDraft } from "../lib/sponsorblock-direct";
import type { SponsorBlockSegmentItem } from "../types/api";

type SponsorBlockPlayer = {
  videoUrl: string;
  positionMs: () => number;
  seek: (seconds: number) => void;
};

type State = {
  player: SponsorBlockPlayer | null;
  openFor: string | null;
  draft: { videoUrl: string; segment: SponsorBlockDraft } | null;
  sent: Record<string, SponsorBlockSegmentItem[]>;
  setPlayer: (player: SponsorBlockPlayer | null) => void;
  toggle: (videoUrl: string) => void;
  setDraft: (videoUrl: string, segment: SponsorBlockDraft | null) => void;
  addSent: (videoUrl: string, segment: SponsorBlockSegmentItem) => void;
};

/** What the SponsorBlock panel under the video shares with the player above it. */
export const useSponsorBlockEditorStore = create<State>((set) => ({
  player: null,
  openFor: null,
  draft: null,
  sent: {},
  setPlayer: (player) => set({ player }),
  toggle: (videoUrl) =>
    set((state) => ({ openFor: state.openFor === videoUrl ? null : videoUrl, draft: null })),
  setDraft: (videoUrl, segment) => set({ draft: segment && { videoUrl, segment } }),
  addSent: (videoUrl, segment) =>
    set((state) => ({
      sent: { ...state.sent, [videoUrl]: [...(state.sent[videoUrl] ?? []), segment] },
    })),
}));

type Notice = { accepted: boolean; accept: () => void };

export const useSponsorBlockNoticeStore = create<Notice>()(
  persist((set) => ({ accepted: false, accept: () => set({ accepted: true }) }), {
    name: "typetype-sponsorblock-notice",
  }),
);
