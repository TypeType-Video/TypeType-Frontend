import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  GLOW_HEIGHT,
  GLOW_PERIOD_MS,
  GLOW_PICTURE,
  GLOW_WIDTH,
  glowAlpha,
  glowBlurSteps,
  glowBox,
  glowIsDue,
} from "../lib/ambient-glow";
import { currentPlayer } from "../lib/ambient-player";

const FADE_STEP_MS = 100;
const BLUR_STEPS = glowBlurSteps();

function layer(): CanvasRenderingContext2D | null {
  const canvas = document.createElement("canvas");
  canvas.width = GLOW_WIDTH;
  canvas.height = GLOW_HEIGHT;
  return canvas.getContext("2d");
}

// Adding the copies up keeps the colors exact, both for the blur and for the fade between two pictures.
function add(to: CanvasRenderingContext2D, from: CanvasImageSource, alpha: number, x = 0, y = 0) {
  to.globalCompositeOperation = "lighter";
  to.globalAlpha = alpha;
  to.drawImage(from, x, y);
}

function drawPicture(
  to: CanvasRenderingContext2D,
  work: CanvasRenderingContext2D,
  video: HTMLVideoElement,
) {
  const { x, y, width, height } = GLOW_PICTURE;
  to.clearRect(0, 0, GLOW_WIDTH, GLOW_HEIGHT);
  to.globalAlpha = 1;
  to.drawImage(video, x, y, width, height);
  work.clearRect(0, 0, GLOW_WIDTH, GLOW_HEIGHT);
  for (const { offset, weight } of BLUR_STEPS) add(work, to.canvas, weight, offset, 0);
  to.clearRect(0, 0, GLOW_WIDTH, GLOW_HEIGHT);
  for (const { offset, weight } of BLUR_STEPS) add(to, work.canvas, weight, 0, offset);
}

export function AmbientGlow({ brightness }: { brightness: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const alpha = glowAlpha(brightness);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    let previous = layer();
    let next = layer();
    const work = layer();
    if (!canvas || !context || !previous || !next || !work) return;
    const root = document.documentElement;
    let frame = 0;
    let last: { at: number; position: number } | null = null;
    let fadeFrom = 0;
    let fadedAt = 0;
    let placed = "";

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const player = currentPlayer();
      if (!player?.rect) canvas.style.opacity = "0";
      if (!player) {
        delete root.dataset.ambientLight;
        last = null;
        return;
      }
      root.dataset.ambientLight = "player";
      root.toggleAttribute("data-ambient-at-top", window.scrollY < 1);
      if (!player.rect || !previous || !next) return;
      canvas.style.opacity = String(alpha);
      const { left, top, width, height } = glowBox(player.rect);
      const place = `translate(${left}px, ${top}px) scale(${width / GLOW_WIDTH}, ${height / GLOW_HEIGHT})`;
      if (place !== placed) {
        placed = place;
        canvas.style.transform = place;
      }
      const position = player.video.currentTime;
      if (glowIsDue(now, last, position)) {
        [previous, next] = [next, previous];
        drawPicture(next, work, player.video);
        fadeFrom = last ? now : now - GLOW_PERIOD_MS;
        fadedAt = 0;
        last = { at: now, position };
      }
      const progress = Math.min(1, (now - fadeFrom) / GLOW_PERIOD_MS);
      const done = fadedAt >= fadeFrom + GLOW_PERIOD_MS;
      if (done || (fadedAt > 0 && now - fadedAt < FADE_STEP_MS)) return;
      fadedAt = now;
      context.clearRect(0, 0, GLOW_WIDTH, GLOW_HEIGHT);
      add(context, previous.canvas, 1 - progress);
      add(context, next.canvas, progress);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      delete root.dataset.ambientLight;
      root.removeAttribute("data-ambient-at-top");
    };
  }, [alpha]);

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={GLOW_WIDTH}
        height={GLOW_HEIGHT}
        data-ambient-light=""
        className="absolute top-0 left-0 max-w-none origin-top-left transition-opacity duration-700"
        style={{ opacity: 0 }}
      />
    </div>,
    document.body,
  );
}
