import { describe, expect, test } from "bun:test";
import { followersOnlyNeedsFollow, twitchFollowStatus } from "../src/lib/twitch-follow-status";

const followed = { channelId: "42", following: true, followedAt: "2025-01-02T03:04:05Z" };
const notFollowed = { channelId: "42", following: false };

describe("Twitch follow status", () => {
  test("a failed lookup is unknown, never not following", () => {
    expect(twitchFollowStatus(true, undefined, true)).toBe("unknown");
  });

  test("an answer wins over a later failed refresh", () => {
    expect(twitchFollowStatus(true, followed, true)).toBe("following");
    expect(twitchFollowStatus(true, notFollowed, false)).toBe("not-following");
  });

  test("waits for the account and the first answer", () => {
    expect(twitchFollowStatus(undefined, undefined, false)).toBe("checking");
    expect(twitchFollowStatus(true, undefined, false)).toBe("checking");
  });

  test("an unlinked viewer does not follow", () => {
    expect(twitchFollowStatus(false, undefined, false)).toBe("not-following");
  });

  test("a follower-only chat asks for a follow only when the viewer surely does not follow", () => {
    expect(followersOnlyNeedsFollow(0, "not-following")).toBe(true);
    expect(followersOnlyNeedsFollow(10, "unknown")).toBe(false);
    expect(followersOnlyNeedsFollow(0, "checking")).toBe(false);
    expect(followersOnlyNeedsFollow(0, "following")).toBe(false);
    expect(followersOnlyNeedsFollow(-1, "not-following")).toBe(false);
    expect(followersOnlyNeedsFollow(null, "not-following")).toBe(false);
  });
});
