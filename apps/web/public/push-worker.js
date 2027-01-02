// Shows the alerts the server sends to this browser. It has no fetch handler: pages and videos never go through it.
const options = new URL(self.location.href).searchParams;
const api = options.get("api") || "/api";
const liveText = options.get("live") || "{name}";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

function picture(url) {
  return url ? `${api}/proxy?url=${encodeURIComponent(url)}` : undefined;
}

function page(alert) {
  if (alert.eventType === "twitch_live_started") {
    const login = String(alert.videoUrl).split("/").pop();
    return `/twitch/watch?c=${encodeURIComponent(login)}`;
  }
  return `/watch?v=${encodeURIComponent(alert.videoUrl || alert.videoId)}`;
}

self.addEventListener("push", (event) => {
  let alert;
  try {
    alert = event.data.json();
  } catch {
    return;
  }
  const live = alert.eventType === "twitch_live_started";
  event.waitUntil(
    self.registration.showNotification(
      live ? liveText.replace("{name}", () => alert.channelName) : alert.channelName,
      {
        body: alert.title,
        icon: picture(alert.channelAvatarUrl) || "/icon-192.png",
        image: picture(alert.thumbnailUrl),
        tag: alert.eventId,
        timestamp: alert.publishedAt > 0 ? alert.publishedAt : Date.now(),
        data: page(alert),
      },
    ),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data || "/"));
});
