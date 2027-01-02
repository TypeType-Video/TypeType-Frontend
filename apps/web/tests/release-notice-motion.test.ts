import { afterEach, beforeEach, expect, test } from "bun:test";
import { playClosing, playOpening } from "../src/lib/release-notice-motion";

const globals = { document: globalThis.document, window: globalThis.window };

function setGlobals(values: object) {
  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
}

let played: unknown[] = [];

// A browser that knows Element.animate but not its ::backdrop target.
const dialog = {
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  animate: (_frames: Keyframe[], options: KeyframeAnimationOptions) => {
    if (options.pseudoElement) {
      throw new SyntaxError("'::backdrop' is an unsupported pseudo-element.");
    }
    played.push(options);
    return { finished: Promise.resolve() };
  },
} as unknown as HTMLElement;

beforeEach(() => {
  played = [];
  setGlobals({
    document: { getElementById: () => null },
    window: { matchMedia: () => ({ matches: false }) },
  });
});

afterEach(() => {
  setGlobals(globals);
});

test("the window opens when the browser cannot fade its backdrop", () => {
  expect(() => playOpening(dialog)).not.toThrow();
  expect(played).toHaveLength(1);
});

test("the window closes when the browser cannot fade its backdrop", async () => {
  await playClosing(dialog);
  expect(played).toHaveLength(1);
});
