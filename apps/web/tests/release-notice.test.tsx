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

const NEWS = [
  m.release_notice_blocked,
  m.release_notice_lives,
  m.release_notice_sponsorblock,
  m.release_notice_comments,
  m.release_notice_home,
  m.release_notice_discord,
];

function expectRows(html: string, messages: (() => string)[]) {
  expect(rows(html)).toHaveLength(messages.length);
  rows(html).forEach((row, index) => {
    expect(row).toContain(messages[index]().replaceAll("'", "&#x27;"));
  });
}

test("announces 1.23 without the server move to a viewer who cannot act on it", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeRows isAdmin={false} />);

  expect(RELEASE_NOTICE).toBe("1.23");
  expectRows(html, NEWS);
  expect(links(html)).toEqual([DISCORD_INVITE_URL]);
});

test("tells an admin first that the Kotlin server is archived", () => {
  const html = renderToStaticMarkup(<ReleaseNoticeRows isAdmin />);

  expectRows(html, [m.release_notice_kotlin, ...NEWS]);
  expect(links(html)).toEqual([
    "https://typetype-video.github.io/Docs-TypeType/self-hosting/migrate-to-go",
    DISCORD_INVITE_URL,
  ]);
  expect(html.match(/target="_blank" rel="noreferrer"/g)).toHaveLength(2);
  expect(html).toContain(`aria-label="${m.release_notice_kotlin_action_label()}"`);
});

test("shows the notice until the viewer closes it, then never again for this release", () => {
  expect(noticeSeen()).toBe(false);

  markNoticeSeen();

  expect(noticeSeen()).toBe(true);
  expect(window.localStorage.getItem(SEEN_KEY)).toBe("1.23");
});

test("shows the new notice to a viewer who only closed the previous one", () => {
  window.localStorage.setItem(SEEN_KEY, "1.22");

  expect(noticeSeen()).toBe(false);
});
