import { m } from "../paraglide/messages.js";
import { ApiError } from "./api";

export function adminPluginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return m.admin_plugins_error_unknown();
  switch (error.code) {
    case "community_warning_not_acknowledged":
      return m.admin_plugins_error_acknowledge();
    case "plugin_no_previous_version":
      return m.admin_plugins_error_no_previous();
    case "plugin_not_installed":
      return m.admin_plugins_error_not_installed();
    case "plugin_change_failed":
      return m.admin_plugins_error_change({ detail: error.message });
  }
  return m.admin_plugins_error_unknown();
}
