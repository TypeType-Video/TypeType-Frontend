import { Heart, Puzzle, Shield, Sparkles, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { siDiscord, siKodi } from "simple-icons";
import { DISCORD_INVITE_URL } from "../lib/discord";
import { m } from "../paraglide/messages.js";
import { ServiceIcon } from "./service-icon";

const GITHUB_URL = "https://github.com/TypeType-Video/TypeType";
const PLUGINS_DOCS_URL = "https://typetype-video.github.io/Docs-TypeType/self-hosting/plugins";
const KODI_INSTALL_URL = "https://github.com/TypeType-Video/TypeType-Kodi#install";
const ACTION =
  "shrink-0 rounded-lg bg-surface-strong px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-surface-soft";
const ACCENT = "var(--color-accent)";

type RowProps = { icon: ReactNode; tint: string; text: string; action?: ReactNode };

function NoticeRow({ icon, tint, text, action }: RowProps) {
  return (
    <li className="release-notice-row flex items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{ color: tint, backgroundColor: `color-mix(in srgb, ${tint} 16%, transparent)` }}
      >
        {icon}
      </span>
      <p className="min-w-0 flex-1 text-xs text-fg-muted">{text}</p>
      {action}
    </li>
  );
}

function NoticeLink({
  href,
  label,
  ariaLabel,
}: {
  href: string;
  label: string;
  ariaLabel?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={ariaLabel} className={ACTION}>
      {label}
    </a>
  );
}

export function ReleaseNoticeRows() {
  return (
    <ul className="flex flex-col gap-4">
      <NoticeRow
        icon={<Heart className="size-4" aria-hidden="true" />}
        tint="var(--color-danger)"
        text={m.release_notice_stars()}
        action={<NoticeLink href={GITHUB_URL} label={m.release_notice_stars_action()} />}
      />
      <NoticeRow
        icon={<ServiceIcon path={siDiscord.path} color="currentColor" label="Discord" />}
        tint={`#${siDiscord.hex}`}
        text={m.release_notice_discord()}
        action={<NoticeLink href={DISCORD_INVITE_URL} label={m.release_notice_discord_action()} />}
      />
      <NoticeRow
        icon={<Puzzle className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        text={m.release_notice_plugins()}
        action={
          <NoticeLink
            href={PLUGINS_DOCS_URL}
            label={m.release_notice_plugins_action()}
            ariaLabel={m.release_notice_plugins_action_label()}
          />
        }
      />
      <NoticeRow
        icon={<ServiceIcon path={siKodi.path} color="currentColor" label="Kodi" />}
        tint={`#${siKodi.hex}`}
        text={m.release_notice_kodi()}
        action={
          <NoticeLink
            href={KODI_INSTALL_URL}
            label={m.release_notice_kodi_action()}
            ariaLabel={m.release_notice_kodi_action_label()}
          />
        }
      />
      <NoticeRow
        icon={<Zap className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        text={m.release_notice_quality()}
      />
      <NoticeRow
        icon={<Shield className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        text={m.release_notice_privacy()}
      />
      <NoticeRow
        icon={<Sparkles className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        text={m.release_notice_improvements()}
      />
    </ul>
  );
}
