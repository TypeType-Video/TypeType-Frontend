import { expect, test } from "bun:test";
import { twitchQualityChoice } from "../src/lib/twitch-quality";
import { pickRendition } from "../src/lib/video-js-quality";

const levels = [
  { id: "0", height: 160 },
  { id: "1", height: 720 },
  { id: "2", height: 1080 },
];

test("keeps the chosen Twitch resolution when a retry changes the rendition IDs", () => {
  const choice = twitchQualityChoice("1", levels);
  const refreshed = [
    { id: "0", height: 720 },
    { id: "1", height: 1080 },
  ];
  expect(pickRendition(refreshed, choice)?.id).toBe("0");
});

test("uses the best lower resolution when a Twitch retry loses the chosen level", () => {
  const choice = twitchQualityChoice("2", levels);
  expect(pickRendition(levels.slice(0, 2), choice)?.height).toBe(720);
});

test("an explicit Auto overrides the saved default, but an unknown rendition does not", () => {
  const preferred = (value: string) => twitchQualityChoice(value, levels) ?? "1080p";
  expect(pickRendition(levels, preferred("auto"))).toBeNull();
  expect(pickRendition(levels, preferred("missing"))?.height).toBe(1080);
});
