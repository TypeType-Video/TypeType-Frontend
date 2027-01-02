import { expect, test } from "bun:test";
import {
  GLOW_PERIOD_MS,
  glowAlpha,
  glowBlurSteps,
  glowBox,
  glowIsDue,
} from "../src/lib/ambient-glow";

test("the glow spreads evenly around the player", () => {
  const player = { left: 100, top: 50, width: 800, height: 450 };
  expect(glowBox(player)).toEqual({ left: -100, top: -175, width: 1200, height: 900 });
});

test("the intensity setting makes the glow lighter or stronger, never more than opaque", () => {
  expect(glowAlpha(100)).toBeCloseTo(0.4);
  expect(glowAlpha(50)).toBeCloseTo(0.2);
  expect(glowAlpha(1000)).toBe(1);
});

test("a new picture comes at once, then one per period while the video moves", () => {
  expect(glowIsDue(0, null, 3)).toBe(true);
  const last = { at: 1000, position: 3 };
  expect(glowIsDue(1000 + GLOW_PERIOD_MS - 1, last, 8)).toBe(false);
  expect(glowIsDue(1000 + GLOW_PERIOD_MS, last, 8)).toBe(true);
});

test("a paused video keeps its glow", () => {
  expect(glowIsDue(60_000, { at: 0, position: 3 }, 3)).toBe(false);
});

test("the blur spreads the light evenly without adding or losing any", () => {
  const steps = glowBlurSteps();
  expect(steps.reduce((sum, { weight }) => sum + weight, 0)).toBeCloseTo(1);
  expect(steps[0].offset).toBe(-steps[steps.length - 1].offset);
  expect(steps[0].weight).toBeCloseTo(steps[steps.length - 1].weight);
  expect(steps[0].weight).toBeLessThan(0.002);
});
