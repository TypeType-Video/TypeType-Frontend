import { ApiError } from "./api";
import { authed } from "./authed";
import { API_BASE as BASE } from "./env";

export type RemoteTv = { deviceId: string; name: string };

/** The TVs of this account that have the TypeType app open. A server without the remote has none. */
export async function fetchTvs(signal?: AbortSignal): Promise<RemoteTv[]> {
  const res = await authed(`${BASE}/remote/devices`, { signal }, { silentStatuses: [404] });
  if (res.status === 404) return [];
  if (!res.ok) throw new ApiError("TV list failed", res.status);
  return (await res.json()) as RemoteTv[];
}

export async function playOnTv(deviceId: string, url: string, positionMs?: number): Promise<void> {
  const res = await authed(
    `${BASE}/remote/devices/${encodeURIComponent(deviceId)}/commands`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "open", url, positionMs }),
    },
    { silentStatuses: [404] },
  );
  if (!res.ok) throw new ApiError("TV did not take the video", res.status);
}
