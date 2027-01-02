import { useBrowserPush } from "../hooks/use-browser-push";
import { m } from "../paraglide/messages.js";
import { ROW, ToggleSwitch } from "./settings-toggle-switch";

export function SettingsBrowserPush() {
  const { available, state, update } = useBrowserPush();
  if (!available || !state || state.support === "none") return null;
  const note =
    state.support === "install"
      ? m.settings_browser_push_install()
      : state.support === "blocked"
        ? m.settings_browser_push_blocked()
        : null;

  return (
    <div className={ROW}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm text-fg">{m.settings_browser_push_label()}</span>
        <span className="text-xs text-fg-soft">
          {note ?? m.settings_browser_push_description()}
        </span>
        {update.isError && !note && (
          <span role="alert" className="text-danger-strong text-xs">
            {m.settings_browser_push_failed()}
          </span>
        )}
      </div>
      {!note && (
        <ToggleSwitch
          checked={update.isPending ? update.variables : state.subscribed}
          ariaLabel={m.settings_browser_push_label()}
          disabled={update.isPending}
          onClick={() => update.mutate(!state.subscribed)}
        />
      )}
    </div>
  );
}
