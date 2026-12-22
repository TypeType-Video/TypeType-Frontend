import { expect, test } from "bun:test";
import {
  blendRecommendationsWithSubscriptions,
  fromRecommendations,
} from "../src/hooks/shorts-feed-utils";
import type { HomeRecommendationsResponse, VideoItem } from "../src/types/api";

const video = (id: string, channel: string): VideoItem => ({
  id,
  title: id,
  url: `https://www.youtube.com/watch?v=${id}`,
  thumbnailUrl: "",
  uploaderName: channel,
  uploaderUrl: `https://www.youtube.com/channel/${channel}`,
  uploaderAvatarUrl: "",
  duration: 30,
  viewCount: 0,
  uploadDate: "",
  uploaded: 0,
  streamType: "video_stream",
  isShortFormContent: true,
  uploaderVerified: false,
  shortDescription: null,
});

const page = (...items: VideoItem[]) =>
  ({ items, nextCursor: null, hasMore: true }) as HomeRecommendationsResponse;

const first = page(video("a1", "A"), video("a2", "A"), video("b1", "B"), video("c1", "C"));
const second = page(video("b2", "B"), video("b3", "B"), video("a3", "A"));

test("the channels of a page take turns", () => {
  expect(fromRecommendations([first]).map((short) => short.title)).toEqual([
    "a1",
    "b1",
    "c1",
    "a2",
  ]);
});

test("a new page never moves the Shorts already listed", () => {
  const before = fromRecommendations([first]);
  const after = fromRecommendations([first, second]);
  expect(after.slice(0, before.length)).toEqual(before);
});

test("the Shorts of followed channels keep their places when the next page arrives", () => {
  const followed = fromRecommendations([page(video("s1", "S"), video("s2", "T"))]);
  const full = page(...Array.from({ length: 12 }, (_, index) => video(`r${index}`, `R${index}`)));
  const blended = blendRecommendationsWithSubscriptions(fromRecommendations([full]), followed);
  const longer = blendRecommendationsWithSubscriptions(
    fromRecommendations([full, second]),
    followed,
  );
  expect(blended.length).toBe(14);
  expect(blended[3].title).toBe("s1");
  expect(longer.slice(0, blended.length)).toEqual(blended);
});
