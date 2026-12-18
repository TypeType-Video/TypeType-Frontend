import { siDiscord, siKofi, siLiberapay } from "simple-icons";
import { DISCORD_INVITE_URL } from "../lib/discord";
import { KOFI_URL, LIBERAPAY_URL } from "../lib/support-links";
import { m } from "../paraglide/messages.js";

const DISCORD = `#${siDiscord.hex}`;
const SUPPORT = [
  { name: "Ko-fi", href: KOFI_URL, icon: siKofi },
  { name: "Liberapay", href: LIBERAPAY_URL, icon: siLiberapay },
];

function BrandMark({ path, color, className }: { path: string; color: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={color} aria-hidden="true" className={className}>
      <path d={path} />
    </svg>
  );
}

function DiscordInvite() {
  return (
    <section
      className="release-notice-row flex flex-col gap-3 rounded-xl border p-4"
      style={{
        borderColor: `color-mix(in srgb, ${DISCORD} 45%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${DISCORD} 14%, transparent)`,
      }}
    >
      <p className="text-sm font-semibold text-fg">{m.release_notice_discord_lead()}</p>
      <p className="text-xs text-fg-muted">{m.release_notice_discord()}</p>
      <a
        href={DISCORD_INVITE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label={m.release_notice_new_tab({ name: m.release_notice_discord_action() })}
        className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-[filter] hover:brightness-110"
        style={{ backgroundColor: DISCORD }}
      >
        <BrandMark path={siDiscord.path} color="currentColor" className="size-4" />
        {m.release_notice_discord_action()}
      </a>
    </section>
  );
}

function SupportLinks() {
  return (
    <section className="release-notice-row flex flex-col gap-3">
      <p className="text-xs text-fg-muted">
        <strong className="font-semibold text-fg">{m.release_notice_support_lead()}</strong>{" "}
        {m.release_notice_support()}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {SUPPORT.map(({ name, href, icon }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={m.release_notice_new_tab({ name })}
            className="flex items-center justify-center gap-2 rounded-lg bg-surface-strong px-3 py-2 text-xs font-medium text-fg transition-colors hover:bg-surface-soft"
          >
            <BrandMark path={icon.path} color={`#${icon.hex}`} className="size-4" />
            {name}
          </a>
        ))}
      </div>
    </section>
  );
}

export function ReleaseNoticeCommunity() {
  return (
    <>
      <DiscordInvite />
      <SupportLinks />
    </>
  );
}
