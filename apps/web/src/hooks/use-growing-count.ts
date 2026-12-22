import { useEffect, useState } from "react";
import { afterNextFrame } from "../lib/after-next-frame";
import { whenIdle } from "../lib/when-idle";

const STEP = 8;
const LONGEST_WAIT_MS = 2_000;

// A page of cards: the first one is drawn at once, the next ones take their places four cards per frame, so the
// arrival of dozens of cards does not stop the scroll.
const FIRST_CARDS = 30;
const CARDS_PER_FRAME = 4;

function useCount(
  total: number,
  first: number,
  step: number,
  schedule: (task: () => void) => () => void,
): number {
  const [count, setCount] = useState(first);
  if (total === 0 && count !== first) setCount(first);
  useEffect(() => {
    if (count >= total) return;
    return schedule(() => setCount((current) => current + step));
  }, [count, total, step, schedule]);
  return Math.min(count, total);
}

const untilIdle = (task: () => void) => whenIdle(task, LONGEST_WAIT_MS);

/** How many items of a long list to draw: the first ones at once, the others a few at a time; an emptied list restarts. */
export function useGrowingCount(total: number): number {
  return useCount(total, STEP, STEP, untilIdle);
}

/** How many cards of a grid to draw; the others keep their place with a skeleton. */
export function useDrawnCards(total: number): number {
  return useCount(total, FIRST_CARDS, CARDS_PER_FRAME, afterNextFrame);
}
