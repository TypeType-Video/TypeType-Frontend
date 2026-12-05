import type { PluginSource } from "../types/plugins";
import { authedJson } from "./authed";
import { API_BASE as BASE } from "./env";

const JSON_HEADERS = { "Content-Type": "application/json" };

export function fetchPluginSources(): Promise<PluginSource[]> {
  return authedJson(`${BASE}/admin/plugins/sources`);
}

export function setPluginSource(
  url: string,
  enabled: boolean,
  acknowledgeWarning: boolean,
): Promise<{ ok: boolean }> {
  return authedJson(`${BASE}/admin/plugins/sources`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify({ url, enabled, acknowledgeWarning }),
  });
}
