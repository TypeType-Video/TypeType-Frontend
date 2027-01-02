import { create } from "zustand";

type State = {
  // Null while no Twitch watch page with a chat is on screen, as when its video goes on in the mini player.
  open: boolean | null;
  toggle: () => void;
};

export const useTwitchPageChatStore = create<State>()((set) => ({
  open: null,
  toggle: () => set((state) => (state.open === null ? state : { open: !state.open })),
}));
