import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AdminPluginRow } from "../src/components/admin-plugin-row";
import type { InstalledPlugin } from "../src/types/plugins";

const at = new Date(2027, 0, 1, 18, 1).getTime();

function row(requestId: string): string {
  const policy = { fetch: [], media: [], urls: [], anyMedia: false };
  const failure = { at, function: "audio", code: "plugin_timeout", source: "upstream" };
  const plugin = {
    id: "org.example.sound",
    tier: "community",
    current: { version: "1.0.0", sha256: "", commit: "" },
    previous: null,
    enabled: true,
    quarantined: false,
    settings: {},
    approvedPolicy: policy,
    lastError: "",
    status: {
      manifest: null,
      policy,
      breaker: "closed",
      stats: {
        calls: 24,
        errors: 1,
        byCode: {},
        p50Ms: 1,
        p95Ms: 2,
        lastError: { ...failure, detail: "request cancelled", requestId },
      },
    },
  } as unknown as InstalledPlugin;
  const nothing = () => {};
  const actions = { onToggle: nothing, onSettings: nothing, onDeny: nothing, onRemove: nothing };
  return renderToStaticMarkup(
    <AdminPluginRow plugin={plugin} systemOn latest={null} pending={false} actions={actions} />,
  );
}

test("the last error of a plugin says when it happened, and names a request only when there is one", () => {
  expect(row("")).toMatch(
    /Last error, Jan 1, 2027, 6:01\sPM: plugin_timeout \(upstream\) request cancelled<\/p>/,
  );
  expect(row("abc")).toContain("request cancelled · request abc");
});
