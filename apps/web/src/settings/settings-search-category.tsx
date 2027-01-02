import { useSettings } from "../hooks/use-settings";
import { SEARCH_CATEGORIES, type SearchCategory } from "../lib/default-search-category";
import { m } from "../paraglide/messages.js";

const LABELS: Record<SearchCategory, () => string> = {
  all: () => m.admin_users_filter_all(),
  videos: () => m.search_filter_videos(),
  channels: () => m.search_filter_channels(),
  playlists: () => m.nav_playlists(),
};

export function SettingsSearchCategory() {
  const { settings, update } = useSettings();

  return (
    <div className="flex min-w-0 flex-col items-start gap-3 border-b border-border pt-1 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="typetype-adaptive-label flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm text-fg">{m.settings_search_category()}</span>
        <span className="text-xs text-fg-soft">{m.settings_search_category_description()}</span>
      </div>
      <select
        aria-label={m.settings_search_category()}
        value={settings.defaultSearchCategory}
        onChange={(event) =>
          update.mutate({ defaultSearchCategory: event.target.value as SearchCategory })
        }
        className="typetype-adaptive-control h-9 w-full max-w-full rounded-sm border border-border-strong bg-app px-2.5 text-sm text-fg sm:w-56"
      >
        {SEARCH_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {LABELS[category]()}
          </option>
        ))}
      </select>
    </div>
  );
}
