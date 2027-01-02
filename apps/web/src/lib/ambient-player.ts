export type AmbientPlayer = { video: HTMLVideoElement; rect: DOMRect | null };

// The light follows the player frame wherever it sits, docked or floating; a frame scrolled out of view or dismissed
// has no rectangle.
export function currentPlayer(): AmbientPlayer | null {
  const frame = document.querySelector<HTMLElement>(".typetype-persistent-player-frame");
  if (!frame || "webFullscreen" in frame.dataset) return null;
  const video = frame.querySelector("video");
  if (!video || video.readyState < 2 || video.videoWidth === 0) return null;
  const rect = frame.getBoundingClientRect();
  const shown =
    !frame.classList.contains("invisible") &&
    rect.width > 0 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight;
  return { video, rect: shown ? rect : null };
}

// Safari accepts a filter value without drawing it, so the blur has to be seen to be trusted.
export function canvasBlurWorks(): boolean {
  const probe = document.createElement("canvas");
  probe.width = 9;
  probe.height = 9;
  const context = probe.getContext("2d", { willReadFrequently: true });
  if (!context) return false;
  context.filter = "blur(2px)";
  context.fillStyle = "#fff";
  context.fillRect(4, 4, 1, 1);
  return context.getImageData(2, 4, 1, 1).data[3] > 0;
}
