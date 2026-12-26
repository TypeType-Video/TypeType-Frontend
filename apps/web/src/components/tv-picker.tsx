import { Tv } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useAnchoredPanel } from "../hooks/use-anchored-panel";
import type { RemoteTv } from "../lib/api-remote";
import { m } from "../paraglide/messages.js";

type Props = {
  tvs: RemoteTv[];
  anchorEl: HTMLElement | null;
  onChoose: (tv: RemoteTv) => void;
  onClose: () => void;
};

export function TvPicker({ tvs, anchorEl, onChoose, onClose }: Props) {
  const { panelRef, panelStyle } = useAnchoredPanel(anchorEl, onClose);

  // Once placed: a hidden panel cannot take the focus.
  const placed = panelStyle.visibility === "visible";
  useEffect(() => {
    if (!placed) return;
    panelRef.current?.querySelector("button")?.focus();
    return () => anchorEl?.focus({ preventScroll: true });
  }, [placed, panelRef, anchorEl]);

  return createPortal(
    <div
      ref={panelRef}
      role="menu"
      aria-label={m.tv_choose()}
      style={panelStyle}
      className="fixed z-50 max-h-[60dvh] w-64 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-border-strong bg-surface p-1 shadow-2xl [animation:dropdown-fade-in_0.15s_ease-out]"
    >
      <p className="px-3 pt-2 pb-1 text-fg-soft text-xs">{m.tv_choose()}</p>
      {tvs.map((tv) => (
        <button
          key={tv.deviceId}
          type="button"
          role="menuitem"
          onClick={() => onChoose(tv)}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-fg text-sm transition-colors hover:bg-surface-strong focus-visible:bg-surface-strong focus-visible:outline-none"
        >
          <Tv size={16} className="shrink-0 text-fg-muted" aria-hidden="true" />
          <span className="min-w-0 truncate">{tv.name || m.tv_unnamed()}</span>
        </button>
      ))}
    </div>,
    document.body,
  );
}
