import { afterEach, expect, test } from "bun:test";
import { useTwitchPageChatStore } from "../src/stores/twitch-page-chat-store";

const open = () => useTwitchPageChatStore.getState().open;
const toggle = () => useTwitchPageChatStore.getState().toggle();

afterEach(() => useTwitchPageChatStore.setState({ open: null }));

test("the button hides the chat of the page, then brings it back", () => {
  useTwitchPageChatStore.setState({ open: true });
  toggle();
  expect(open()).toBe(false);
  toggle();
  expect(open()).toBe(true);
});

test("nothing to hide away from a Twitch watch page", () => {
  toggle();
  expect(open()).toBeNull();
});
