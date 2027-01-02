import { type ReactNode, useEffect } from "react";
import { useTwitchPageChatStore } from "../stores/twitch-page-chat-store";
import { useWatchLayoutStore } from "../stores/watch-layout-store";

type Props = {
  children: ReactNode;
  chat?: ReactNode;
  // Without a player there is no button to bring the chat back, so it stays.
  player?: boolean;
};

// The stage with the chat beside it; in cinema mode the stage takes the whole width and the chat moves under it.
export function TwitchWatchLayout({ children, chat, player = true }: Props) {
  const cinema = useWatchLayoutStore((state) => state.cinemaMode);
  const hidden = useTwitchPageChatStore((state) => state.open === false) && player;
  const hasChat = Boolean(chat);
  useEffect(() => {
    if (!hasChat) return;
    useTwitchPageChatStore.setState({ open: true });
    return () => useTwitchPageChatStore.setState({ open: null });
  }, [hasChat]);
  return (
    <div
      className={cinema ? "flex flex-col gap-4" : "flex flex-col gap-4 lg:flex-row lg:items-start"}
    >
      {children}
      {chat && !hidden && (
        <aside
          className={
            cinema
              ? "h-[28rem] w-full"
              : "w-full lg:sticky lg:top-4 lg:h-[calc(100vh-6rem)] lg:w-96"
          }
        >
          {chat}
        </aside>
      )}
    </div>
  );
}
