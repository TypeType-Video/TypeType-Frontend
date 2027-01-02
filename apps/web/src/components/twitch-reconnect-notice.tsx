import { Link } from "@tanstack/react-router";
import { useTwitchAccount } from "../hooks/use-twitch";
import { m } from "../paraglide/messages.js";

export function TwitchReconnectNotice() {
  const account = useTwitchAccount();
  if (!account.data?.needsReconnect) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 border-[#9146ff] border-l-2 bg-surface px-4 py-3"
    >
      <p className="text-fg text-sm">{m.twitch_reconnect_notice()}</p>
      <Link
        to="/twitch-session"
        search={{ channel: undefined }}
        className="rounded-lg bg-[#9146ff] px-3 py-1.5 font-medium text-sm text-white hover:bg-[#772ce8]"
      >
        {m.twitch_reconnect_action()}
      </Link>
    </div>
  );
}
