import { EyeOff, Link2, PanelLeft, PauseCircle, Rss, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { m } from "../paraglide/messages.js";

type RowProps = { icon: ReactNode; lead: string; text: string };

function NoticeRow({ icon, lead, text }: RowProps) {
  return (
    <li className="release-notice-row flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
        {icon}
      </span>
      <p className="min-w-0 flex-1 text-xs text-fg-muted">
        <strong className="font-semibold text-fg">{lead}</strong> {text}
      </p>
    </li>
  );
}

export function ReleaseNoticeRows({ isAdmin }: { isAdmin: boolean }) {
  return (
    <ul className="flex flex-col gap-4">
      <NoticeRow
        icon={<PauseCircle className="size-4" aria-hidden="true" />}
        lead={m.release_notice_pause_lead()}
        text={m.release_notice_pause()}
      />
      <NoticeRow
        icon={<Rss className="size-4" aria-hidden="true" />}
        lead={m.release_notice_subscriptions_lead()}
        text={m.release_notice_subscriptions()}
      />
      <NoticeRow
        icon={<PanelLeft className="size-4" aria-hidden="true" />}
        lead={m.release_notice_sidebar_lead()}
        text={m.release_notice_sidebar()}
      />
      <NoticeRow
        icon={<Link2 className="size-4" aria-hidden="true" />}
        lead={m.release_notice_search_lead()}
        text={m.release_notice_search()}
      />
      {isAdmin ? (
        <NoticeRow
          icon={<ShieldCheck className="size-4" aria-hidden="true" />}
          lead={m.release_notice_admin_lead()}
          text={m.release_notice_admin()}
        />
      ) : (
        <NoticeRow
          icon={<EyeOff className="size-4" aria-hidden="true" />}
          lead={m.release_notice_ai_lead()}
          text={m.release_notice_ai()}
        />
      )}
    </ul>
  );
}
