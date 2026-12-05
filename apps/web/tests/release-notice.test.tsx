import { beforeEach, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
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

test("announces 1.22 in the order of the release", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeRows />);
  const texts = [
    m.release_notice_stars(),
    m.release_notice_discord(),
    m.release_notice_plugins(),
    m.release_notice_kodi(),
    m.release_notice_quality(),
    m.release_notice_privacy(),
    m.release_notice_improvements(),
  ];

  expect(RELEASE_NOTICE).toBe("1.22");
  expect(rows(html)).toHaveLength(texts.length);
  rows(html).forEach((row, index) => {
    expect(row).toContain(texts[index].replaceAll("'", "&#x27;"));
  });
});

test("links GitHub, Discord, the plugins docs and the Kodi install steps in new tabs", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeRows />);

  expect(links(html)).toEqual([
    "https://github.com/TypeType-Video/TypeType",
    DISCORD_INVITE_URL,
    "https://typetype-video.github.io/Docs-TypeType/self-hosting/plugins",
    "https://github.com/TypeType-Video/TypeType-Kodi#install",
  ]);
  expect(html.match(/target="_blank" rel="noreferrer"/g)).toHaveLength(4);
  expect(html).toContain(`aria-label="${m.release_notice_plugins_action_label()}"`);
  expect(html).toContain(`aria-label="${m.release_notice_kodi_action_label()}"`);
});

test("draws the Discord and Kodi rows with their brand marks", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeRows />);

  expect(html).toContain('aria-label="Discord"');
  expect(html).toContain('aria-label="Kodi"');
});

test("shows the notice until the viewer closes it, then never again for this release", () => {
  expect(noticeSeen()).toBe(false);

  markNoticeSeen();

  expect(noticeSeen()).toBe(true);
  expect(window.localStorage.getItem(SEEN_KEY)).toBe("1.22");
});

test("shows the new notice to a viewer who only closed the previous one", () => {
  window.localStorage.setItem(SEEN_KEY, "1.21");

  expect(noticeSeen()).toBe(false);
});
