import { expect, test } from "bun:test";
import { normalizeInstanceCapabilities } from "../src/lib/api-instance";
import { pushKeyBytes, sameBytes } from "../src/lib/push-subscription";

const shown: { title: string; options: { body: string; icon: string; data: string } }[] = [];
const opened: string[] = [];
type Handler = (event: Record<string, unknown>) => void;

async function worker(search: string): Promise<Record<string, Handler>> {
  const handlers: Record<string, Handler> = {};
  const scope = {
    location: { href: `https://tt.example/push-worker.js?${search}` },
    addEventListener: (name: string, handler: Handler) => {
      handlers[name] = handler;
    },
    registration: {
      showNotification: (title: string, options: (typeof shown)[number]["options"]) =>
        shown.push({ title, options }),
    },
    clients: { openWindow: (url: string) => opened.push(url) },
  };
  const source = await Bun.file(new URL("../public/push-worker.js", import.meta.url)).text();
  new Function("self", source)(scope);
  return handlers;
}

test("an alert names the channel, keeps pictures on the instance and opens the right page", async () => {
  const on = await worker(new URLSearchParams({ api: "/api", live: "{name} is live" }).toString());
  const push = (alert: unknown) => on.push({ data: { json: () => alert }, waitUntil: () => {} });
  push({
    eventType: "twitch_live_started",
    eventId: "a",
    channelName: "Run$&ner",
    title: "Speedrun",
    videoUrl: "https://www.twitch.tv/runner",
    channelAvatarUrl: "https://a.example/r.png",
  });
  push({
    eventType: "subscription_new_video",
    eventId: "b",
    channelName: "Channel",
    title: "A video",
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  });
  expect(shown.map((alert) => alert.title)).toEqual(["Run$&ner is live", "Channel"]);
  expect(shown[0]?.options).toMatchObject({
    body: "Speedrun",
    icon: "/api/proxy?url=https%3A%2F%2Fa.example%2Fr.png",
    data: "/twitch/watch?c=runner",
  });
  expect(shown[1]?.options.data).toBe(
    `/watch?v=${encodeURIComponent("https://www.youtube.com/watch?v=dQw4w9WgXcQ")}`,
  );
  on.notificationclick({
    notification: { close: () => {}, data: "/twitch/watch?c=runner" },
    waitUntil: () => {},
  });
  expect(opened).toEqual(["/twitch/watch?c=runner"]);
});

test("the server key is offered only when the instance sends alerts", () => {
  const read = (pushNotifications: unknown) =>
    normalizeInstanceCapabilities({ guestAllowed: true, pushNotifications })?.webPushKey;
  expect(read({ enabled: true, webPublicKey: "BAbc" })).toBe("BAbc");
  expect(read({ enabled: false, webPublicKey: "BAbc" })).toBeNull();
  expect(read({ enabled: true })).toBeNull();
  expect(read(undefined)).toBeNull();
});

test("a subscription made with another server key is not kept", () => {
  const key = pushKeyBytes("_-8B");
  expect([...key]).toEqual([255, 239, 1]);
  expect(sameBytes(key.buffer, key)).toBe(true);
  expect(sameBytes(new Uint8Array([255, 239, 2]).buffer, key)).toBe(false);
  expect(sameBytes(null, key)).toBe(false);
});
