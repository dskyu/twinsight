import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Twinsight research interface", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Twinsight — Two worlds of insight<\/title>/i);
  assert.match(html, /One query\./);
  assert.match(html, /Two worlds of insight\./);
  assert.match(html, /DUAL-MARKET INTELLIGENCE/);
  assert.match(html, /INTERACTIVE PROTOTYPE/);
  assert.match(html, /DEMO DATA · SEARCH \+ PLAYWRIGHT PROTOTYPE/);
  assert.match(html, /PLAYWRIGHT FALLBACK/);
  assert.doesNotMatch(html, /Your site is taking shape|react-loading-skeleton/);
});

test("ships the dual-agent graph and auditable execution trace", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

  assert.match(page, /Canvas/);
  assert.match(page, /AgentNode/);
  assert.match(page, /ChainOfThought/);
  assert.match(page, /CHINA SCOUT/);
  assert.match(page, /GLOBAL SCOUT/);
  assert.match(page, /BROWSER SCOUT · PLAYWRIGHT/);
  assert.match(page, /Playwright 交互式补采/);
  assert.match(page, /不暴露模型内部推理/);
  assert.doesNotMatch(page, /SkeletonPreview/);
});

test("includes a runnable Playwright browser-scout collector", async () => {
  const runner = await readFile(
    new URL("../scripts/browser-scout.mjs", import.meta.url),
    "utf8",
  );

  assert.match(runner, /from "playwright-core"/);
  assert.match(runner, /chromium\.connectOverCDP/);
  assert.match(runner, /xiaohongshu/);
  assert.match(runner, /微信公众号/);
  assert.match(runner, /X Latest/);
  assert.match(runner, /no challenge bypass/);
});
