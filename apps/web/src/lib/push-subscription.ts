import { m } from "../paraglide/messages.js";
import { API_BASE } from "./env";
import { isIosDevice, isIosStandaloneApp } from "./ios-device";

export type PushSupport = "ready" | "install" | "blocked" | "none";

export function pushSupport(): PushSupport {
  if (typeof window === "undefined" || !window.isSecureContext) return "none";
  const able = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!able) return isIosDevice() && !isIosStandaloneApp() ? "install" : "none";
  return Notification.permission === "denied" ? "blocked" : "ready";
}

export function pushKeyBytes(key: string): Uint8Array<ArrayBuffer> {
  const text = atob(key.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(text, (letter) => letter.charCodeAt(0));
}

export function sameBytes(left: ArrayBuffer | null | undefined, right: Uint8Array): boolean {
  if (!left || left.byteLength !== right.length) return false;
  return new Uint8Array(left).every((byte, index) => byte === right[index]);
}

function workerUrl(): string {
  const options = new URLSearchParams({
    api: API_BASE,
    live: m.notification_twitch_live({ name: "{name}" }),
  });
  return `/push-worker.js?${options}`;
}

export async function currentPushSubscription(): Promise<PushSubscription | null> {
  if (pushSupport() !== "ready") return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

// A subscription only answers to the key it was made with, so another server key needs another subscription.
export async function subscribeToPush(publicKey: string): Promise<PushSubscription> {
  await navigator.serviceWorker.register(workerUrl(), { scope: "/" });
  const { pushManager } = await navigator.serviceWorker.ready;
  const key = pushKeyBytes(publicKey);
  const current = await pushManager.getSubscription();
  if (current && sameBytes(current.options.applicationServerKey, key)) return current;
  await current?.unsubscribe();
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

export async function unsubscribeFromPush(): Promise<void> {
  const subscription = await currentPushSubscription().catch(() => null);
  await subscription?.unsubscribe().catch(() => false);
}
