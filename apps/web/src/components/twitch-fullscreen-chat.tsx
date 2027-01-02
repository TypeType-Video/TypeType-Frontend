import { selectFullscreen, usePlayer } from "@videojs/react";
import type { ReactNode } from "react";
import { useTwitchFullscreenChatStore } from "../stores/twitch-fullscreen-chat-store";
import { useTwitchPageChatStore } from "../stores/twitch-page-chat-store";
import { TwitchChatToggle } from "./twitch-chat-toggle";

// In fullscreen the chat runs down the whole right side of the video with no backdrop, under the control bar so its
// buttons stay reachable; a control bar button shows or hides it, and the choice is kept for the next live or past
// broadcast. Outside fullscreen the same button shows or hides the chat of the page, for that page only.
export function TwitchFullscreenChat({ children }: { children: ReactNode }) {
  const fullscreen = usePlayer(selectFullscreen)?.isFullscreen === true;
  const open = useTwitchFullscreenChatStore((state) => state.open);
  const toggle = useTwitchFullscreenChatStore((state) => state.toggle);
  const pageOpen = useTwitchPageChatStore((state) => state.open);
  const togglePage = useTwitchPageChatStore((state) => state.toggle);
  if (!fullscreen)
    return pageOpen === null ? null : <TwitchChatToggle open={pageOpen} onToggle={togglePage} />;
  return (
    <>
      <TwitchChatToggle open={open} onToggle={toggle} />
      {open && (
        <div className="absolute inset-y-0 right-0 z-10 w-[22rem] max-w-[45%]">{children}</div>
      )}
    </>
  );
}
