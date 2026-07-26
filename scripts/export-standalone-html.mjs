import fs from "node:fs";
import path from "node:path";

const globalReport = JSON.parse(
  fs.readFileSync(path.resolve("app/evidence.json"), "utf8"),
);
const domesticReport = JSON.parse(
  fs.readFileSync(path.resolve("app/domestic-evidence.json"), "utf8"),
);

const primaryOutput =
  "/Users/youngzhou/Documents/last30day/results/AI陪伴产品-双市场多渠道研究.html";
const legacyOutput =
  "/Users/youngzhou/Documents/last30day/results/AI陪伴应用-英文世界观察.html";

const meta = {
  bilibili: ["哔哩哔哩", "B站", "bilibili", "00AEEC", "cn"],
  xiaohongshu: ["小红书", "小红书", "xiaohongshu", "FF2442", "cn"],
  douyin: ["抖音", "抖音", "tiktok", "111111", "cn"],
  zhihu: ["知乎", "知乎", "zhihu", "0084FF", "cn"],
  tieba: ["百度贴吧", "贴吧", "baidu", "2932E1", "cn"],
  weibo: ["微博", "微博", "sinaweibo", "E6162D", "cn"],
  kuaishou: ["快手", "快手", "kuaishou", "FF4906", "cn"],
  reddit: ["Reddit", "Reddit", "reddit", "FF4500", "global"],
  x: ["X / Twitter", "X", "x", "111111", "global"],
  youtube: ["YouTube", "YouTube", "youtube", "FF0000", "global"],
  tiktok: ["TikTok", "TikTok", "tiktok", "111111", "global"],
  instagram: ["Instagram", "Instagram", "instagram", "E4405F", "global"],
  threads: ["Threads", "Threads", "threads", "111111", "global"],
  hackernews: ["Hacker News", "HN", "ycombinator", "F0652F", "global"],
  github: ["GitHub", "GitHub", "github", "181717", "global"],
  digg: ["Digg", "Digg", "digg", "111111", "global"],
  pinterest: ["Pinterest", "Pinterest", "pinterest", "BD081C", "global"],
  arxiv: ["arXiv", "arXiv", "arxiv", "B31B1B", "global"],
  techmeme: ["Techmeme", "Techmeme", "rss", "EF6C00", "global"],
  trustpilot: ["Trustpilot", "Trustpilot", "trustpilot", "00B67A", "global"],
  linkedin: ["LinkedIn", "LinkedIn", "linkedin", "0A66C2", "global"],
  grounding: ["开放网页", "Web", "googlechrome", "4285F4", "global"],
};

const escape = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const statusLabel = (status, count) => {
  if (count) return "已采集";
  return (
    {
      blocked: "登录受阻",
      timeout: "采集超时",
      "no-results": "暂无结果",
      error: "接口异常",
      unreachable: "暂不可用",
    }[status] || status
  );
};

const logo = (source, size = "") => {
  const [label, short, slug, color] = meta[source];
  return `<span class="logo ${size}"><i>${escape(short.slice(0, 1))}</i><img src="https://cdn.simpleicons.org/${slug}/${color}" alt="${escape(label)} Logo" onerror="this.style.display='none'"></span>`;
};

const channels = [
  ...Object.entries(domesticReport.source_status).map(([id, status]) => ({
    id,
    market: "cn",
    status: status.state,
    detail: status.detail,
    items: (domesticReport.items_by_source[id] || []).map((item) => ({
      id: item.item_id,
      title: item.title || "未记录标题",
      body: item.snippet || item.why_relevant || item.title || "",
      snippet: item.snippet || item.why_relevant || "",
      author: item.author || "",
      container: "",
      publishedAt: item.published_at || "",
      dateConfidence: item.date_confidence || "unknown",
      engagement: item.engagement || {},
      url: item.url || "",
      whyRelevant: item.why_relevant || "",
      transcript: "",
      comments: [],
    })),
  })),
  ...globalReport.sources.map((source) => ({
    id: source.id,
    market: "global",
    status: source.status,
    detail: source.detail || "",
    items: source.items,
  })),
];

const engagementLabels = {
  score: "赞同",
  num_comments: "评论",
  likes: "点赞",
  reposts: "转发",
  replies: "回复",
  quotes: "引用",
  views: "浏览",
  comments: "评论",
  shares: "分享",
  saves: "收藏",
  points: "积分",
  reactions: "反应",
  postCount: "聚合帖",
  uniqueAuthors: "作者",
  danmaku: "弹幕",
  card_count: "卡片热度",
};

const cardsFor = (channel) =>
  channel.items
    .map((item, index) => {
      const searchable = [
        item.title,
        item.body,
        item.snippet,
        item.author,
        item.container,
        item.whyRelevant,
        item.transcript,
      ]
        .join(" ")
        .toLowerCase();
      const engagement = Object.entries(item.engagement || {})
        .filter(([key, value]) => engagementLabels[key] && String(value) !== "0")
        .slice(0, 4)
        .map(
          ([key, value]) =>
            `<span><strong>${escape(value)}</strong>${engagementLabels[key]}</span>`,
        )
        .join("");
      const comments = item.comments?.length
        ? `<p class="raw-label">已保存评论</p><pre>${escape(
            item.comments
              .map((comment) =>
                typeof comment === "string"
                  ? comment
                  : JSON.stringify(comment, null, 2),
              )
              .join("\n\n"),
          )}</pre>`
        : "";
      const transcript = item.transcript
        ? `<p class="raw-label">视频转录</p><pre>${escape(item.transcript)}</pre>`
        : "";
      return `<article class="card" data-search="${escape(searchable)}">
        <div class="card-meta"><span>${String(index + 1).padStart(2, "0")}</span><b>${escape(meta[channel.id][1])}</b><time>${escape(item.publishedAt || "日期未知")}</time></div>
        <h3>${escape(item.title)}</h3>
        <p class="byline">${escape(item.author || "作者未记录")}${item.container ? ` · ${escape(item.container)}` : ""}${item.dateConfidence === "platform_display_no_year" ? " · 平台未显示年份" : ""}</p>
        <p class="preview">${escape(item.snippet || item.whyRelevant || item.body || item.title)}</p>
        <div class="engagement">${engagement || "<i>暂无平台互动数据</i>"}</div>
        <div class="actions">
          <details><summary>查看保存内容</summary><div class="raw">${item.whyRelevant ? `<p class="raw-label">相关性说明</p><p>${escape(item.whyRelevant)}</p>` : ""}<p class="raw-label">保存的原文或摘要</p><pre>${escape(item.body || item.snippet || item.title)}</pre>${transcript}${comments}</div></details>
          ${item.url ? `<a href="${escape(item.url)}" target="_blank" rel="noreferrer">打开原帖 ↗</a>` : ""}
        </div>
      </article>`;
    })
    .join("");

const channelSections = channels
  .map((channel) => {
    const [label, short, , color] = meta[channel.id];
    const count = channel.items.length;
    const content = count
      ? `<p class="platform-note"><i style="background:#${color}"></i>互动量只用于理解 ${escape(label)} 内部热度，不与其他平台直接比较。</p><div class="card-grid">${cardsFor(channel)}</div>`
      : `<div class="empty"><strong>${escape(statusLabel(channel.status, count))}</strong><p>${escape(channel.detail || "本轮没有保存到该渠道的公开结果。")}</p></div>`;
    return `<section class="channel" data-market="${channel.market}" data-source="${channel.id}">
      <header>${logo(channel.id, "large")}<div><small>${channel.market === "cn" ? "中国语境" : "英文世界"}</small><h2>${escape(label)}</h2><p>${escape(short)} · ${count} 条结果</p></div><b>${escape(statusLabel(channel.status, count))}</b></header>
      ${content}
    </section>`;
  })
  .join("");

const scanTiles = channels
  .map(
    (channel) =>
      `<div class="scan-tile" data-market="${channel.market}">${logo(channel.id)}<span><strong>${escape(meta[channel.id][0])}</strong><small>${channel.items.length ? `${channel.items.length} 条` : escape(statusLabel(channel.status, 0))}</small></span></div>`,
  )
  .join("");

const channelButtons = channels
  .map(
    (channel) =>
      `<button data-channel="${channel.id}" data-market="${channel.market}">${logo(channel.id, "small")}${escape(meta[channel.id][1])}<b>${channel.items.length}</b></button>`,
  )
  .join("");

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>AI 陪伴产品 · 双市场多渠道声音研究</title>
  <meta name="description" content="国内与英文世界 22 个尝试渠道、170 条公开证据的结构化研究页面。">
  <style>
    :root{--ink:#0b1113;--paper:#f2f1eb;--white:#fffefa;--line:rgba(11,17,19,.13);--muted:#6c7472;--lime:#caff38;--cyan:#32d9dd;--violet:#917cff}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;min-width:320px;background:var(--paper);color:var(--ink);font-family:"PingFang SC","Microsoft YaHei",-apple-system,BlinkMacSystemFont,sans-serif}a{color:inherit}button,input{font:inherit}button{cursor:pointer}mark{background:rgba(202,255,56,.62)}
    .hero{position:relative;overflow:hidden;padding:0 5vw;background:radial-gradient(circle at 15% 70%,rgba(50,217,221,.13),transparent 27%),radial-gradient(circle at 85% 40%,rgba(145,124,255,.17),transparent 30%),#050809;color:#f5f7f6}.hero:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:46px 46px;pointer-events:none}nav{position:relative;height:78px;border-bottom:1px solid rgba(255,255,255,.11);display:flex;align-items:center;justify-content:space-between;color:#747e7b;font:9px ui-monospace;letter-spacing:.12em}.brand{color:#fff;font-size:19px;font-weight:850;letter-spacing:-.04em}.brand em{color:var(--lime);font-style:normal}
    .hero-main{position:relative;max-width:1160px;margin:auto;padding:96px 0 64px;text-align:center}.badge,.kicker{font:700 10px ui-monospace;letter-spacing:.17em}.badge{display:inline-block;padding:8px 12px;border:1px solid rgba(202,255,56,.22);border-radius:99px;color:var(--lime)}h1{margin:34px 0 28px;font-size:clamp(52px,7.3vw,106px);line-height:.91;letter-spacing:-.075em;font-weight:520}h1 span{background:linear-gradient(90deg,#65ebed,#f5f7f7 48%,#a590ff);background-clip:text;color:transparent}.lede{max-width:720px;margin:auto;color:#909b98;font-size:18px;line-height:1.8}
    .search{max-width:880px;margin:40px auto 0;padding:8px 8px 8px 18px;border:1px solid rgba(255,255,255,.15);border-radius:15px;display:flex;gap:12px;align-items:center;background:rgba(12,17,18,.92)}.search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#fff;font-size:16px}.search button{min-height:46px;padding:0 18px;border:0;border-radius:9px;background:var(--lime);font-weight:750}.suggest{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin-top:14px}.suggest button{border:0;background:transparent;color:#7d8784;font-size:10px}
    .metrics{position:relative;display:grid;grid-template-columns:repeat(4,1fr);max-width:1380px;margin:auto;border-top:1px solid rgba(255,255,255,.11)}.metrics div{padding:25px;border-right:1px solid rgba(255,255,255,.11)}.metrics strong{font-size:42px;font-weight:450}.metrics span{margin-left:9px;color:#68726f;font-size:11px}
    .scan{padding:100px 5vw;background:#080c0d;color:#fff}.heading{display:grid;grid-template-columns:1fr .45fr;gap:5vw;align-items:end;margin-bottom:40px}.kicker{color:#6b7472}.scan .kicker{color:var(--lime)}.heading h2{margin:12px 0 0;font-size:clamp(36px,4.6vw,62px);line-height:1;letter-spacing:-.06em}.heading>p{margin:0;color:var(--muted);line-height:1.8}.scan-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.scan-tile{min-height:75px;padding:12px;border:1px solid rgba(255,255,255,.09);border-radius:12px;display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.02)}.scan-tile span{display:flex;flex-direction:column;gap:4px}.scan-tile strong{font-size:11px}.scan-tile small{color:#68726f;font-size:9px}
    .shell{padding:110px 5vw}.overview{display:grid;grid-template-columns:1.25fr .75fr;gap:14px}.lead{min-height:340px;padding:30px;border-radius:24px;background:radial-gradient(circle at 90% 15%,rgba(145,124,255,.18),transparent 30%),var(--ink);color:#fff;display:flex;flex-direction:column}.lead small{color:var(--lime)}.lead h3{margin:auto 0 0;font-size:clamp(28px,3.6vw,52px);line-height:1.12;letter-spacing:-.055em}.stats{display:grid;grid-template-columns:1fr 1fr;border-left:1px solid var(--line);border-top:1px solid var(--line)}.stats div{padding:22px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-between}.stats strong{font-size:48px}.stats span{color:var(--muted);font-size:10px}
    .insights{background:var(--white)}.insight-grid{display:grid;grid-template-columns:repeat(4,1fr);border-left:1px solid var(--line);border-top:1px solid var(--line)}.insight{min-height:310px;padding:24px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column}.insight>span{color:#969e9b;font:10px ui-monospace}.insight h3{margin:auto 0 12px;font-size:22px;letter-spacing:-.04em}.insight p{margin:0;color:var(--muted);font-size:13px;line-height:1.75}
    .comparison{display:grid;gap:12px}.pair{border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--white)}.pair header{padding:22px;border-bottom:1px solid var(--line)}.pair h3{margin:0;font-size:22px}.pair header p{margin:7px 0 0;color:var(--muted)}.pair-body{display:grid;grid-template-columns:1fr 54px 1fr}.pair-body div{padding:22px;min-height:130px}.pair-body div:first-child{background:rgba(50,217,221,.04)}.pair-body div:last-child{background:rgba(145,124,255,.04)}.pair-body i{display:grid;place-items:center;border-inline:1px solid var(--line);font-style:normal}.pair-body small{font:8px ui-monospace;letter-spacing:.1em}.pair-body p{color:#4d5553;font-size:13px;line-height:1.75}.pair footer{padding:17px 22px;background:#f5f4ef;color:#655f55;font-size:12px}
    .library{background:var(--white)}.toolbar{position:sticky;z-index:10;top:0;margin-bottom:48px;padding:14px 0;border-block:1px solid var(--line);background:rgba(255,254,250,.95);backdrop-filter:blur(18px)}.market-tabs,.channel-tabs{display:flex;gap:6px;overflow:auto}.market-tabs{margin-bottom:10px}.toolbar button{min-height:34px;padding:0 11px;border:1px solid var(--line);border-radius:99px;background:transparent;display:flex;align-items:center;gap:6px;white-space:nowrap;font-size:10px}.toolbar button.active{background:var(--ink);color:#fff}.toolbar button b{opacity:.5;font-size:8px}.channels{display:grid;gap:80px}.channel{scroll-margin-top:140px}.channel>header{padding-bottom:17px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:13px}.channel header div{flex:1}.channel header small{color:#777f7d;font:8px ui-monospace;letter-spacing:.1em}.channel h2{margin:3px 0 0;font-size:28px}.channel header p{margin:3px 0 0;color:var(--muted);font-size:10px}.channel header>b{font-size:10px;color:#747c79}.platform-note{padding:13px;margin:0;background:#f5f4ef;color:#777f7d;font-size:10px}.platform-note i{display:inline-block;width:6px;height:6px;margin-right:8px;border-radius:50%}
    .card-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:11px;margin-top:13px}.card{min-width:0;min-height:360px;padding:20px;border:1px solid var(--line);border-radius:15px;display:flex;flex-direction:column;background:#fff}.card-meta{display:flex;gap:7px;color:#969e9b;font:8px ui-monospace}.card-meta b{color:#6854cf}.card-meta time{margin-left:auto}.card h3{margin:19px 0 0;font-size:18px;line-height:1.3;overflow-wrap:anywhere}.byline{color:var(--muted);font-size:10px}.preview{display:-webkit-box;overflow:hidden;color:#505856;font-size:12px;line-height:1.72;-webkit-box-orient:vertical;-webkit-line-clamp:5}.engagement{display:flex;flex-wrap:wrap;gap:5px;margin-top:auto}.engagement span,.engagement i{padding:5px 8px;border-radius:99px;background:#f1f2ee;color:#767e7c;font-size:9px;font-style:normal}.engagement strong{margin-right:4px;color:var(--ink)}.actions{margin-top:15px;padding-top:13px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:10px;font-weight:700}.actions a{text-decoration:none}.actions summary{color:#6854cf;cursor:pointer}
    details[open]:before{content:"";position:fixed;z-index:20;inset:0;background:rgba(4,7,8,.72);backdrop-filter:blur(9px)}.raw{position:fixed;z-index:21;inset:5vh 5vw;max-width:1000px;margin:auto;padding:30px;overflow:auto;border-radius:22px;background:#0b1113;color:#c3cbc8}.raw-label{margin:25px 0 9px;color:var(--lime);font:800 9px ui-monospace;letter-spacing:.13em}.raw pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.8 inherit}.empty{min-height:140px;padding:24px;border:1px dashed var(--line);background:#f7f6f2}.empty p{color:var(--muted);line-height:1.7}
    .logo{position:relative;width:38px;height:38px;flex:none;border:1px solid rgba(11,17,19,.12);border-radius:10px;display:grid;place-items:center;overflow:hidden;background:#fff;font-size:9px;font-weight:800}.logo img{position:absolute;width:60%;height:60%;object-fit:contain}.logo.small{width:24px;height:24px;border-radius:7px}.logo.large{width:54px;height:54px;border-radius:14px}
    .method{background:#e8e7df}.method-grid{display:grid;grid-template-columns:repeat(3,1fr);border-left:1px solid var(--line);border-top:1px solid var(--line)}.method-grid article{min-height:220px;padding:24px;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}.method-grid h3{margin:60px 0 10px}.method-grid p{margin:0;color:var(--muted);font-size:12px;line-height:1.8}.scope{padding:17px;margin-top:18px;border:1px solid rgba(128,88,23,.15);border-radius:11px;background:rgba(243,173,62,.06);color:#765e39;font-size:12px;line-height:1.7}footer{padding:48px 5vw;background:var(--ink);color:#fff;display:flex;justify-content:space-between;color:#747e7b;font-size:10px}
    @media(max-width:1100px){.scan-grid{grid-template-columns:repeat(3,1fr)}.insight-grid{grid-template-columns:repeat(2,1fr)}.card-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:720px){.hero{padding:0 20px}h1{font-size:50px}.search{flex-wrap:wrap}.search input{flex-basis:100%;min-height:40px}.metrics{grid-template-columns:repeat(2,1fr)}.scan,.shell{padding:78px 20px}.heading{grid-template-columns:1fr;gap:18px}.scan-grid,.card-grid,.insight-grid,.method-grid{grid-template-columns:1fr}.overview{grid-template-columns:1fr}.pair-body{grid-template-columns:1fr}.pair-body i{min-height:42px;border-inline:0;border-block:1px solid var(--line)}.raw{inset:3vh 12px;padding:20px}footer{flex-direction:column;gap:20px}}
  </style>
</head>
<body>
  <header class="hero">
    <nav><span class="brand">SIGNAL<em>/30</em></span><span>RESEARCH DATA READY · CN ↔ GLOBAL</span></nav>
    <div class="hero-main"><span class="badge">DUAL-MARKET VOICE INTELLIGENCE</span><h1>一个关键词，<br><span>看见两侧真实声音。</span></h1><p class="lede">把国内与英文世界的公开讨论放进同一张研究地图。从渠道覆盖、共同议题到原始证据，逐层看清 AI 陪伴产品体验。</p>
      <form class="search" id="search-form"><input id="search-input" value="AI 陪伴产品 用户体验" aria-label="输入研究关键词"><button>运行检索 ↗</button></form>
      <div class="suggest">${["AI companion apps", "长期记忆", "人格一致性", "情感依赖", "虚拟恋人"].map((item) => `<button type="button" data-query="${item}">${item}</button>`).join("")}</div>
    </div>
    <div class="metrics"><div><strong>170</strong><span>条证据</span></div><div><strong>22</strong><span>尝试渠道</span></div><div><strong>15</strong><span>有效渠道</span></div><div><strong>2</strong><span>市场语境</span></div></div>
  </header>
  <section class="scan"><div class="heading"><div><p class="kicker">CHANNEL COVERAGE</p><h2>每个渠道，都保留自己的语境。</h2></div><p>数量与互动只在平台内部解释。空结果和受阻渠道同样保留，让研究边界可见。</p></div><div class="scan-grid">${scanTiles}</div></section>
  <section class="shell"><div class="heading"><div><p class="kicker">RESEARCH OVERVIEW</p><h2>从 170 条声音里，先看最重要的变化。</h2></div><p>英文侧覆盖 ${globalReport.rangeFrom} 至 ${globalReport.rangeTo}；国内侧为公开搜索页高信号样本。</p></div><div class="overview"><article class="lead"><small>双市场 · 一句话判断</small><h3>AI 陪伴的竞争已经从“能不能聊天”，转向“能不能维持一段连续、稳定且有边界的关系体验”。</h3></article><div class="stats"><div><strong id="result-count">170</strong><span>命中证据</span></div><div><strong id="channel-count">15</strong><span>有效渠道</span></div><div><strong>35</strong><span>国内结果</span></div><div><strong>135</strong><span>海外结果</span></div></div></div></section>
  <section class="shell insights"><div class="heading"><div><p class="kicker">WHAT WE LEARNED</p><h2>四个影响产品留存的核心信号</h2></div><p>每条结论都标记适用市场和证据渠道，避免把单个平台的热度当成市场共识。</p></div><div class="insight-grid">
    <article class="insight"><span>01 · 双市场</span><h3>记忆不是事实库，而是关系连续性</h3><p>用户检验的是几周后能否自然接住共同经历、情绪与未完话题。</p></article>
    <article class="insight"><span>02 · 英文世界</span><h3>人格一致性决定沉浸</h3><p>模型升级、过滤策略和角色漂移，比单次回答是否聪明更容易造成关系断裂。</p></article>
    <article class="insight"><span>03 · 中国语境</span><h3>产品叙事更强调拟人感与情绪价值</h3><p>国内内容更常从虚拟恋人、生活搭子和具体使用场景切入。</p></article>
    <article class="insight"><span>04 · 产品底线</span><h3>安全已经成为体验本身</h3><p>功能关停、情感依赖、危机干预和现实关系边界正在进入产品设计核心。</p></article>
  </div></section>
  <section class="shell"><div class="heading"><div><p class="kicker">CROSS-MARKET SYNTHESIS</p><h2>同一个问题，两种讲法。</h2></div><p>把共同事实和叙事差异拆开，判断哪里是产品共性，哪里只是渠道表达方式不同。</p></div><div class="comparison">
    <article class="pair"><header><h3>陪伴价值如何被表达</h3><p>两侧都把 AI 陪伴从工具使用转向持续关系与情绪价值。</p></header><div class="pair-body"><div><small>中国语境</small><p>以生活搭子、虚拟恋人和体验视频为主，表达更场景化。</p></div><i>↔</i><div><small>英文世界</small><p>更多讨论孤独、依恋、边界和长期关系质量。</p></div></div><footer>叙事温差：国内先展示“它陪你做什么”，海外更常追问“这段关系改变了什么”。</footer></article>
    <article class="pair"><header><h3>沉浸感的真正门槛</h3><p>共同指向记忆、人格和语音等持续体验，而不是单轮回答能力。</p></header><div class="pair-body"><div><small>中国语境</small><p>侧重拟人角色、情绪表达和角色包装带来的第一印象。</p></div><i>↔</i><div><small>英文世界</small><p>更频繁反馈记忆丢失、人格漂移及升级后的关系断裂。</p></div></div><footer>叙事温差：国内偏获客入口，海外偏长期留存，二者拼在一起才是完整体验漏斗。</footer></article>
  </div></section>
  <section class="shell library"><div class="heading"><div><p class="kicker">EVIDENCE LIBRARY</p><h2>先选市场，再进入每个渠道。</h2></div><p>原文、转录与评论均来自本轮缓存；缺失内容不补写，异常渠道不隐藏。</p></div>
    <div class="toolbar"><div class="market-tabs"><button class="active" data-filter-market="all">全部市场</button><button data-filter-market="cn">中国语境</button><button data-filter-market="global">英文世界</button></div><div class="channel-tabs"><button class="active" data-channel="all">全部渠道</button>${channelButtons}</div></div>
    <div class="channels">${channelSections}</div>
  </section>
  <section class="shell method"><div class="heading"><div><p class="kicker">METHOD & LIMITS</p><h2>把研究边界，也放进报告里。</h2></div><p>透明呈现数据来源、失败渠道和时间范围，避免过度解读。</p></div><div class="method-grid"><article><span>01</span><h3>两种采集路径</h3><p>英文侧来自 last30days 运行缓存；国内侧来自公开搜索结果页。</p></article><article><span>02</span><h3>时间范围不同</h3><p>国内平台可能返回历史高相关内容，页面逐条保留日期可信度。</p></article><article><span>03</span><h3>异常同样是结果</h3><p>超时、无结果、登录受阻和接口异常均保留，不把缺失数据误写成市场沉默。</p></article></div><p class="scope">${escape(domesticReport.scope_note)} 英文侧为最近 30 天运行缓存；国内平台结果包含平台返回的历史高相关内容。</p></section>
  <footer><span class="brand">SIGNAL<em>/30</em></span><span>互动量用于判断平台内讨论热度，不代表观点真实性或跨平台可比性。</span></footer>
  <script>
    const topicAliases=["ai陪伴产品用户体验","ai陪伴用户体验","ai陪伴产品","ai陪伴","aicompanionappsuserexperience","aicompanionapps","aicompanion"];
    const expansions={"长期记忆":["长期记忆","记忆","memory","remember","recall","context"],"人格一致性":["人格一致性","人格","personality","persona","character","consistent","drift"],"情感依赖":["情感依赖","依赖","emotional","attachment","dependence","lonely","relationship","bond"],"虚拟恋人":["虚拟恋人","virtual girlfriend","virtual boyfriend","romance","romantic","lover"]};
    const normalize=v=>v.toLowerCase().replace(/[\\s·—_./,:;，。！？!?()[\\]{}'"“”‘’+\\-]/g,"");
    const sections=[...document.querySelectorAll(".channel")],cards=[...document.querySelectorAll(".card")],marketButtons=[...document.querySelectorAll("[data-filter-market]")],channelButtons=[...document.querySelectorAll("[data-channel]")];
    let activeMarket="all",activeChannel="all",terms=[];
    function apply(){
      let visibleCards=0,visibleChannels=0;
      sections.forEach(section=>{
        const marketOk=activeMarket==="all"||section.dataset.market===activeMarket;
        const channelOk=activeChannel==="all"||section.dataset.source===activeChannel;
        [...section.querySelectorAll(".card")].forEach(card=>{const match=!terms.length||terms.some(term=>card.dataset.search.includes(term.toLowerCase()));card.hidden=!match;if(match)visibleCards++});
        const has=[...section.querySelectorAll(".card")].some(card=>!card.hidden);
        section.hidden=!marketOk||!channelOk||(!has&&terms.length>0);
        if(!section.hidden&&has)visibleChannels++;
      });
      document.querySelector("#result-count").textContent=visibleCards||0;document.querySelector("#channel-count").textContent=visibleChannels||0;
    }
    marketButtons.forEach(button=>button.onclick=()=>{activeMarket=button.dataset.filterMarket;activeChannel="all";marketButtons.forEach(x=>x.classList.toggle("active",x===button));channelButtons.forEach(x=>x.classList.toggle("active",x.dataset.channel==="all"));apply()});
    channelButtons.forEach(button=>button.onclick=()=>{activeChannel=button.dataset.channel;const m=button.dataset.market;if(activeChannel!=="all"&&m){activeMarket=m;marketButtons.forEach(x=>x.classList.toggle("active",x.dataset.filterMarket===m))}channelButtons.forEach(x=>x.classList.toggle("active",x===button));apply()});
    function run(q){document.querySelector("#search-input").value=q;const n=normalize(q);terms=topicAliases.includes(n)?[]:(expansions[q]||q.trim().toLowerCase().split(/\\s+/).filter(Boolean));activeMarket="all";activeChannel="all";marketButtons.forEach(x=>x.classList.toggle("active",x.dataset.filterMarket==="all"));channelButtons.forEach(x=>x.classList.toggle("active",x.dataset.channel==="all"));apply();document.querySelector(".library").scrollIntoView({behavior:"smooth"})}
    document.querySelector("#search-form").onsubmit=e=>{e.preventDefault();run(document.querySelector("#search-input").value)};
    document.querySelectorAll("[data-query]").forEach(button=>button.onclick=()=>run(button.dataset.query));
    apply();
  </script>
</body>
</html>`;

for (const output of [primaryOutput, legacyOutput]) {
  fs.writeFileSync(output, html, "utf8");
  console.log(output);
}
