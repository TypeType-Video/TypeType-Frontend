import { beforeEach, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ReleaseNoticeCommunity } from "../src/components/release-notice-community";
import { ReleaseNoticeRows } from "../src/components/release-notice-rows";
import { DISCORD_INVITE_URL } from "../src/lib/discord";
import { markNoticeSeen, noticeSeen, RELEASE_NOTICE } from "../src/lib/release-notice";
import { m } from "../src/paraglide/messages.js";

const SEEN_KEY = "typetype-release-notice";

beforeEach(() => {
  window.localStorage.removeItem(SEEN_KEY);
});

function rows(html: string): string[] {
  return html.match(/<li[\s\S]*?<\/li>/g) ?? [];
}

function links(html: string): string[] {
  return Array.from(html.matchAll(/<a href="([^"]*)"/g), (match) =>
    match[1].replaceAll("&amp;", "&"),
  );
}

const NEWS = [
  m.release_notice_pause,
  m.release_notice_subscriptions,
  m.release_notice_sidebar,
  m.release_notice_search,
];

function expectRows(html: string, messages: (() => string)[]) {
  expect(rows(html)).toHaveLength(messages.length);
  rows(html).forEach((row, index) => {
    expect(row).toContain(messages[index]().replaceAll("'", "&#x27;"));
  });
}

test("announces 1.24 with the AI filter to a viewer", () => {
  expect(RELEASE_NOTICE).toBe("1.24");
  expectRows(renderToStaticMarkup(<ReleaseNoticeRows isAdmin={false} />), [
    ...NEWS,
    m.release_notice_ai,
  ]);
});

test("tells an admin what stays off until they turn it on", () => {
  expectRows(renderToStaticMarkup(<ReleaseNoticeRows isAdmin />), [
    ...NEWS,
    m.release_notice_admin,
  ]);
});

test("invites to the Discord first, then links Ko-fi and Liberapay, in new tabs", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeCommunity />);

  expect(links(html)).toEqual([
    DISCORD_INVITE_URL,
    "https://ko-fi.com/typetypevideo",
    "https://liberapay.com/TypeType-Video",
  ]);
  expect(html.match(/target="_blank" rel="noreferrer"/g)).toHaveLength(3);
});

test("shows the notice until the viewer closes it, then never again for this release", () => {
  expect(noticeSeen()).toBe(false);

  markNoticeSeen();

  expect(noticeSeen()).toBe(true);
  expect(window.localStorage.getItem(SEEN_KEY)).toBe("1.24");
});

test("shows the new notice to a viewer who only closed the previous one", () => {
  window.localStorage.setItem(SEEN_KEY, "1.23");

  expect(noticeSeen()).toBe(false);
});
