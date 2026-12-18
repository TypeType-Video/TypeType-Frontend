import { connectionSpeed } from "./connection-speed";

// The speed each size needs to start and keep playing: about one and a half times what YouTube sends for it.
const SPEED_NEEDED: ReadonlyArray<[number, number]> = [
  [2160, 25_000_000],
  [1440, 13_000_000],
  [1080, 6_500_000],
  [720, 3_500_000],
  [480, 1_800_000],
];

export function speedQuality(bytesPerSecond: number): number {
  const bits = bytesPerSecond * 8;
  return SPEED_NEEDED.find(([, needed]) => bits >= needed)?.[0] ?? 360;
}

export function automaticSabrQuality(
  screenShortSide: number,
  devicePixelRatio: number,
  saveData = false,
  effectiveType = "",
  bytesPerSecond: number | null = null,
): string {
  const constrained = saveData || effectiveType === "slow-2g" || effectiveType === "2g";
  if (constrained) return "360p";
  if (effectiveType === "3g") return "720p";
  const physicalHeight = Math.max(360, screenShortSide * Math.max(1, devicePixelRatio));
  const screenHeight =
    [2160, 1440, 1080, 720, 480, 360].find((candidate) => candidate <= physicalHeight) ?? 360;
  if (bytesPerSecond === null || bytesPerSecond <= 0) return `${screenHeight}p`;
  return `${Math.min(screenHeight, speedQuality(bytesPerSecond))}p`;
}

type NetworkInformation = {
  effectiveType?: string;
  saveData?: boolean;
};

export function resolvePreferredSabrQuality(
  defaultQuality: string | undefined,
): string | undefined {
  if (defaultQuality?.toLowerCase() !== "auto" || typeof window === "undefined") {
    return defaultQuality;
  }
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return automaticSabrQuality(
    Math.min(window.screen.width, window.screen.height),
    window.devicePixelRatio,
    connection?.saveData,
    connection?.effectiveType,
    connectionSpeed(),
  );
}

/** The height a quality setting allows, 720 when it names none. */
export function qualityLimit(quality: string | undefined): number {
  const height = quality ? Number.parseInt(quality, 10) : 720;
  return Number.isFinite(height) ? height : 720;
}

/** The height the player starts at: sent with the bootstrap, so the server prepares that very playback. */
export function bootstrapQuality(defaultQuality: string | undefined): number {
  return qualityLimit(resolvePreferredSabrQuality(defaultQuality ?? "auto"));
}
