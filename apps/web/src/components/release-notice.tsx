import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../hooks/use-auth";
import { useCurrentSettings } from "../hooks/use-current-settings";
import { markNoticeSeen, noticeSeen, RELEASE_NOTES_URL } from "../lib/release-notice";
import { m } from "../paraglide/messages.js";
import { ReleaseNoticeCommunity } from "./release-notice-community";
import { ReleaseNoticeRows } from "./release-notice-rows";

const SHOW_DELAY_MS = 2500;
const PRIMARY_ACTION =
  "rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong";

// What the release brings, shown once per release after the page had a moment to settle.
export function ReleaseNotice() {
  const { settingsReady } = useCurrentSettings();
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    markNoticeSeen();
    setClosing(true);
  }, []);

  useEffect(() => {
    if (!settingsReady || noticeSeen()) return;
    const timer = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [settingsReady]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    confirmRef.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  if (!open) return null;
  return createPortal(
    <div
      role="none"
      data-closing={closing ? "" : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="release-notice-backdrop fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-black/60 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="release-notice-title"
        data-closing={closing ? "" : undefined}
        onAnimationEnd={(event) => {
          if (closing && event.target === event.currentTarget) setOpen(false);
        }}
        className="release-notice m-auto flex w-full max-w-md flex-col gap-5 rounded-2xl border border-border-strong bg-surface p-5 shadow-2xl"
      >
        <p
          id="release-notice-title"
          className="flex items-center gap-2 text-base font-semibold text-fg"
        >
          <Sparkles className="size-5 text-accent" aria-hidden="true" />
          {m.release_notice_title()}
        </p>
        <ReleaseNoticeRows isAdmin={isAdmin} />
        <ReleaseNoticeCommunity />
        <button ref={confirmRef} type="button" onClick={close} className={PRIMARY_ACTION}>
          {m.release_notice_confirm()}
        </button>
        <a
          href={RELEASE_NOTES_URL}
          target="_blank"
          rel="noreferrer"
          aria-label={m.release_notice_new_tab({ name: m.release_notice_notes() })}
          className="-mt-2 self-center text-xs text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
        >
          {m.release_notice_notes()}
        </a>
      </div>
    </div>,
    document.body,
  );
}
