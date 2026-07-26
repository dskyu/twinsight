import { chromium } from "playwright-core";

const query = process.argv.slice(2).join(" ").trim();
const endpoint = process.env.BROWSER_CDP_ENDPOINT;
const token = process.env.BROWSER_CDP_TOKEN;

if (!query) {
  throw new Error('Usage: npm run browser:scout -- "AI Agent"');
}

if (!endpoint) {
  throw new Error(
    "BROWSER_CDP_ENDPOINT is required. Point it at an authorized Chromium CDP endpoint.",
  );
}

const channels = [
  {
    id: "xiaohongshu",
    label: "小红书",
    hrefIncludes: "/explore/",
    url: `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(query)}`,
  },
  {
    id: "wechat",
    label: "微信公众号",
    hrefIncludes: "mp.weixin.qq.com",
    url: `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(query)}`,
  },
  {
    id: "x-latest",
    label: "X Latest",
    hrefIncludes: "/status/",
    url: `https://x.com/search?q=${encodeURIComponent(query)}&src=typed_query&f=live`,
  },
];

function normalizeRows(rows, channel) {
  const seen = new Set();

  return rows
    .map((row) => ({
      channel: channel.label,
      collector: "playwright",
      title: row.text.replace(/\s+/g, " ").trim(),
      url: row.href,
    }))
    .filter((row) => {
      if (row.title.length < 12 || seen.has(row.url)) return false;
      seen.add(row.url);
      return true;
    })
    .slice(0, 8);
}

async function collectChannel(context, channel) {
  const page = await context.newPage();

  try {
    await page.goto(channel.url, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    await page.locator("body").waitFor({ state: "visible", timeout: 10_000 });

    for (let step = 0; step < 3; step += 1) {
      await page.mouse.wheel(0, 900);
      await page.waitForTimeout(450);
    }

    const rows = await page.locator("a").evaluateAll(
      (anchors, hrefIncludes) =>
        anchors
          .map((anchor) => ({
            href: anchor.href,
            text:
              anchor.getAttribute("aria-label") ||
              anchor.textContent ||
              anchor.getAttribute("title") ||
              "",
          }))
          .filter((row) => row.href.includes(hrefIncludes)),
      channel.hrefIncludes,
    );

    return {
      channel: channel.label,
      status: "collected",
      items: normalizeRows(rows, channel),
    };
  } catch (error) {
    return {
      channel: channel.label,
      status: "unavailable",
      items: [],
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    await page.close();
  }
}

const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
const browser = await chromium.connectOverCDP(endpoint, { headers });
const context = browser.contexts()[0] ?? (await browser.newContext());

try {
  const results = [];
  for (const channel of channels) {
    results.push(await collectChannel(context, channel));
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        query,
        collectedAt: new Date().toISOString(),
        policy:
          "Public or explicitly authorized sessions only; no challenge bypass.",
        results,
      },
      null,
      2,
    )}\n`,
  );
} finally {
  await browser.close();
}
