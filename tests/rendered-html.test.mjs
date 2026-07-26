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

test("server-renders the dual-market research page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /Twinsight — AI 陪伴双市场多渠道研究/);
  assert.match(html, /一个关键词/);
  assert.match(html, /170/);
  assert.match(html, /22/);
  assert.match(html, /中国语境/);
  assert.match(html, /英文世界/);
  assert.doesNotMatch(html, /codex-preview/);
});

test("ships both normalized source datasets", async () => {
  const [globalReport, domesticReport] = await Promise.all([
    readFile(new URL("../app/evidence.json", import.meta.url), "utf8").then(
      JSON.parse,
    ),
    readFile(
      new URL("../app/domestic-evidence.json", import.meta.url),
      "utf8",
    ).then(JSON.parse),
  ]);

  const globalCount = globalReport.sources.reduce(
    (sum, source) => sum + source.items.length,
    0,
  );
  const domesticCount = Object.values(domesticReport.items_by_source).reduce(
    (sum, items) => sum + items.length,
    0,
  );
  const attemptedChannels =
    globalReport.sources.length +
    Object.keys(domesticReport.source_status).length;
  const activeChannels =
    globalReport.sources.filter((source) => source.items.length).length +
    Object.values(domesticReport.items_by_source).filter(
      (items) => items.length,
    ).length;

  assert.equal(globalCount, 135);
  assert.equal(domesticCount, 35);
  assert.equal(globalCount + domesticCount, 170);
  assert.equal(attemptedChannels, 22);
  assert.equal(activeChannels, 15);
});

test("standalone HTML contains every channel and evidence card", async () => {
  const html = await readFile(
    new URL(
      "../../results/AI陪伴产品-双市场多渠道研究.html",
      import.meta.url,
    ),
    "utf8",
  );

  assert.equal((html.match(/class="channel"/g) || []).length, 22);
  assert.equal((html.match(/class="card"/g) || []).length, 170);
  assert.match(html, /data-filter-market="cn"/);
  assert.match(html, /data-filter-market="global"/);
});
