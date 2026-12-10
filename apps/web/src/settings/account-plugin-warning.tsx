import { useEffect } from "react";
import { createPortal } from "react-dom";
import { overlayLayer } from "../lib/overlay-layers";
import { m } from "../paraglide/messages.js";
import type { AccountPlugin } from "../types/plugins";

type Props = {
  plugin: AccountPlugin;
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function AccountPluginWarning({ plugin, pending, onConfirm, onCancel }: Props) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);

  const hosts = [...new Set([...(plugin.fetch ?? []), ...(plugin.sockets ?? [])])].sort();
  const hasSecrets = plugin.fields.some((field) => field.type === "secret");
  return createPortal(
    <>
      <div
        role="none"
        className={`fixed inset-0 ${overlayLayer.confirm} bg-black/60 backdrop-blur-sm`}
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-plugin-warning-title"
        className={`fixed left-1/2 top-1/2 ${overlayLayer.confirm} flex max-h-[85vh] w-[min(28rem,92vw)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-xl border border-border-strong bg-surface p-5 shadow-2xl`}
      >
        <p id="account-plugin-warning-title" className="text-sm font-semibold text-fg">
          {m.settings_plugins_warning_title({ plugin: plugin.name })}
        </p>
        <p className="text-xs text-fg-muted">{m.settings_plugins_warning_receives()}</p>
        <p className="text-xs text-fg-muted">{m.settings_plugins_warning_acts()}</p>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-fg-muted">{m.settings_plugins_warning_hosts()}</p>
          {hosts.length === 0 ? (
            <p className="text-xs text-fg-soft">{m.admin_plugins_no_host()}</p>
          ) : (
            <ul className="space-y-0.5">
              {hosts.map((host) => (
                <li key={host} className="break-all font-mono text-xs text-fg">
                  {host}
                </li>
              ))}
            </ul>
          )}
        </div>
        {hasSecrets && (
          <p className="text-xs text-fg-muted">{m.settings_plugins_warning_secrets()}</p>
        )}
        {plugin.tier !== "official" && (
          <p className="text-xs text-fg">{m.settings_plugins_warning_community()}</p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg bg-surface-strong px-3.5 py-1.5 text-sm text-fg-muted transition-colors hover:bg-surface-soft hover:text-fg"
          >
            {m.ui_cancel()}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className="rounded-lg bg-fg px-3.5 py-1.5 text-sm font-medium text-app transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {m.settings_plugins_warning_confirm()}
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
