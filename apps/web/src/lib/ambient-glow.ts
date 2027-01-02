// The soft glow: one small blurred picture of the video every few seconds, stretched far around the player and faded
// into the next one.
export const GLOW_WIDTH = 110;
export const GLOW_HEIGHT = 75;
export const GLOW_PICTURE = { x: 15, y: 15, width: 80, height: 45 };
export const GLOW_PERIOD_MS = 5_000;

const BLUR_PX = 5;
const BLUR_STEP_PX = 1.5;

const SCALE_X = 1.5;
const SCALE_Y = 2;
const ALPHA = 0.4;

type Box = { left: number; top: number; width: number; height: number };

export function glowBox(player: Box): Box {
  const width = player.width * SCALE_X;
  const height = player.height * SCALE_Y;
  return {
    left: player.left - (width - player.width) / 2,
    top: player.top - (height - player.height) / 2,
    width,
    height,
  };
}

export function glowAlpha(brightness: number): number {
  return Math.min(1, (ALPHA * brightness) / 100);
}

/** A paused picture is drawn once: nothing moves until the video does. */
export function glowIsDue(
  now: number,
  last: { at: number; position: number } | null,
  position: number,
): boolean {
  if (!last) return true;
  return now - last.at >= GLOW_PERIOD_MS && position !== last.position;
}

/** How much each shifted copy of the picture counts in the blur. Safari has no blur of its own on a canvas. */
export function glowBlurSteps(): Array<{ offset: number; weight: number }> {
  const reach = Math.ceil((BLUR_PX * 3) / BLUR_STEP_PX);
  const steps = Array.from({ length: reach * 2 + 1 }, (_, index) => {
    const offset = (index - reach) * BLUR_STEP_PX;
    return { offset, weight: Math.exp(-(offset ** 2) / (2 * BLUR_PX ** 2)) };
  });
  const total = steps.reduce((sum, step) => sum + step.weight, 0);
  return steps.map(({ offset, weight }) => ({ offset, weight: weight / total }));
}
