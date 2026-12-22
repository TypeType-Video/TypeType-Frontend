import { expect, test } from "bun:test";
import {
  addShortsRouteEntry,
  createShortsRouteEntry,
  mergeShortsRouteEntries,
  resolveShortsRouteTarget,
  shortsPathRedirectSearch,
  toPublicShortsUrl,
} from "../src/lib/shorts-route";
import type { VideoStream } from "../src/types/stream";

function stream(id: string, title: string): VideoStream {
  return {
    id,
    title,
    thumbnail: "",
    rawThumbnail: "",
    rawChannelAvatar: "",
    channelName: "Channel",
    channelAvatar: "",
    views: 0,
    duration: 30,
  };
}

test("canonicalizes a YouTube Shorts URL to a public video id", () => {
  expect(resolveShortsRouteTarget("https://youtube.com/shorts/2-J9d2VbA6o")).toEqual({
    publicParam: "2-J9d2VbA6o",
    sourceUrl: "https://www.youtube.com/watch?v=2-J9d2VbA6o",
  });
  expect(toPublicShortsUrl("https://youtube.com/shorts/2-J9d2VbA6o", "https://example.com")).toBe(
    "https://example.com/shorts?v=2-J9d2VbA6o",
  );
});

test("redirects a Shorts path id to canonical route search", () => {
  expect(shortsPathRedirectSearch("2-J9d2VbA6o")).toEqual({ v: "2-J9d2VbA6o" });
  expect(shortsPathRedirectSearch("invalid")).toBeNull();
});

test("keeps direct route entries stable and replaces placeholders with feed metadata", () => {
  const direct = createShortsRouteEntry("2-J9d2VbA6o");
  if (!direct) throw new Error("Expected a direct route entry");
  const matching = stream("https://youtube.com/shorts/2-J9d2VbA6o", "Loaded metadata");
  const next = stream("https://www.youtube.com/watch?v=CGZvS2LjfiQ", "Next");

  expect(mergeShortsRouteEntries([direct], [matching, next])).toEqual([matching, next]);
});

test("loads the direct route thumbnail through the instance proxy", () => {
  const direct = createShortsRouteEntry("2-J9d2VbA6o");
  if (!direct) throw new Error("Expected a direct route entry");

  expect(direct.rawThumbnail).toBe("https://i.ytimg.com/vi/2-J9d2VbA6o/hq720.jpg");
  expect(direct.thumbnail).toContain("/proxy?url=");
  expect(direct.thumbnail).not.toMatch(/^https:\/\/i\.ytimg\.com/);
});

test("rejects unsupported direct route values", () => {
  expect(resolveShortsRouteTarget("not a video")).toBeNull();
  expect(createShortsRouteEntry("https://example.com/video/2-J9d2VbA6o")).toBeNull();
});

test("moving to a Short of the feed keeps the list in order", () => {
  const url = (id: string) => `https://www.youtube.com/watch?v=${id}`;
  const feed = ["k5Z7sFwFF7Q", "myZ9kn9MIWQ", "QP5Fs3AYuWE"].map((id) => stream(url(id), id));
  const opened = addShortsRouteEntry([], feed, "5sI0GF9YvW4");
  const before = mergeShortsRouteEntries(opened, feed).map((item) => item.id);
  const moved = addShortsRouteEntry(opened, feed, "QP5Fs3AYuWE");
  expect(moved).toBe(opened);
  expect(mergeShortsRouteEntries(moved, feed).map((item) => item.id)).toEqual(before);
  expect(before[0]).toBe(url("5sI0GF9YvW4"));
});
