import { authed, authedJson } from "./authed";
import { API_BASE as BASE } from "./env";
import { subscribeToPush, unsubscribeFromPush } from "./push-subscription";

const DEVICE_KEY = "typetype-push-device";

function pushDeviceId(): string {
  const saved = localStorage.getItem(DEVICE_KEY);
  if (saved) return saved;
  const id = `web-${crypto.randomUUID()}`;
  localStorage.setItem(DEVICE_KEY, id);
  return id;
}

export async function enablePush(publicKey: string): Promise<void> {
  const { endpoint, keys } = (await subscribeToPush(publicKey)).toJSON();
  await authedJson(`${BASE}/notifications/push/devices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      deviceId: pushDeviceId(),
      platform: "web",
      endpoint,
      p256dh: keys?.p256dh,
      auth: keys?.auth,
    }),
  });
}

export async function disablePush(): Promise<void> {
  await unsubscribeFromPush();
  await authed(
    `${BASE}/notifications/push/devices/${encodeURIComponent(pushDeviceId())}`,
    { method: "DELETE" },
    { silentStatuses: [404] },
  );
}
