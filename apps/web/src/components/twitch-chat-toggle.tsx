import { MessageSquare, MessageSquareOff } from "lucide-react";
import { createPortal } from "react-dom";
import { usePlayerBarSlot } from "../hooks/use-player-bar-slot";
import { BAR_BUTTON } from "../lib/videojs-menu-classes";
import { m } from "../paraglide/messages.js";

/** The control bar button that shows or hides the chat of the video. */
export function TwitchChatToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const slot = usePlayerBarSlot();
  if (!slot) return null;
  const label = open ? m.twitch_chat_hide() : m.twitch_chat_show();
  const Icon = open ? MessageSquareOff : MessageSquare;
  return createPortal(
    <button
      type="button"
      aria-pressed={open}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={BAR_BUTTON}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>,
    slot,
  );
}
