import { Archive, Languages, Radio, RefreshCw, ShieldCheck, ThumbsUp } from "lucide-react";
import type { ReactNode } from "react";
import { siDiscord } from "simple-icons";
import { DISCORD_INVITE_URL } from "../lib/discord";
import { m } from "../paraglide/messages.js";
import { ServiceIcon } from "./service-icon";

const MIGRATE_URL = "https://typetype-video.github.io/Docs-TypeType/self-hosting/migrate-to-go";
const ACTION =
  "shrink-0 rounded-lg bg-surface-strong px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:bg-surface-soft";
const ACCENT = "var(--color-accent)";

type RowProps = { icon: ReactNode; tint: string; lead: string; text: string; action?: ReactNode };

function NoticeRow({ icon, tint, lead, text, action }: RowProps) {
  return (
    <li className="release-notice-row flex items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-full"
        style={{ color: tint, backgroundColor: `color-mix(in srgb, ${tint} 16%, transparent)` }}
      >
        {icon}
      </span>
      <p className="min-w-0 flex-1 text-xs text-fg-muted">
        <strong className="font-semibold text-fg">{lead}</strong> {text}
      </p>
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

export function ReleaseNoticeRows({ isAdmin }: { isAdmin: boolean }) {
  return (
    <ul className="flex flex-col gap-4">
      {isAdmin && (
        <NoticeRow
          icon={<Archive className="size-4" aria-hidden="true" />}
          tint="var(--color-danger)"
          lead={m.release_notice_kotlin_lead()}
          text={m.release_notice_kotlin()}
          action={
            <NoticeLink
              href={MIGRATE_URL}
              label={m.release_notice_kotlin_action()}
              ariaLabel={m.release_notice_kotlin_action_label()}
            />
          }
        />
      )}
      <NoticeRow
        icon={<RefreshCw className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        lead={m.release_notice_blocked_lead()}
        text={m.release_notice_blocked()}
      />
      <NoticeRow
        icon={<Radio className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        lead={m.release_notice_lives_lead()}
        text={m.release_notice_lives()}
      />
      <NoticeRow
        icon={<ShieldCheck className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        lead={m.release_notice_sponsorblock_lead()}
        text={m.release_notice_sponsorblock()}
      />
      <NoticeRow
        icon={<Languages className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        lead={m.release_notice_comments_lead()}
        text={m.release_notice_comments()}
      />
      <NoticeRow
        icon={<ThumbsUp className="size-4" aria-hidden="true" />}
        tint={ACCENT}
        lead={m.release_notice_home_lead()}
        text={m.release_notice_home()}
      />
      <NoticeRow
        icon={<ServiceIcon path={siDiscord.path} color="currentColor" label="Discord" />}
        tint={`#${siDiscord.hex}`}
        lead={m.release_notice_discord_lead()}
        text={m.release_notice_discord()}
        action={<NoticeLink href={DISCORD_INVITE_URL} label={m.release_notice_discord_action()} />}
      />
    </ul>
  );
}
