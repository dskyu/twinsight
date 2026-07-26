"use client";

import {
  datasetStats,
  engagementHeat,
  FULL_DATASET,
  loadResearchDataset,
  queryTerms,
  sortItems,
  type Engagement,
  type Market,
  type ResearchChannel,
  type ResearchDataset,
  type ResearchItem,
  type RunState,
  type SortMode,
} from "./research";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_QUERY = "AI 陪伴产品 用户体验";
const SUGGESTIONS = [
  "AI companion apps",
  "长期记忆",
  "人格一致性",
  "情感依赖",
  "虚拟恋人",
];

const SCAN_PHASES = [
  ["解析双语关键词", "扩展中文、英文与产品体验维度"],
  ["扫描国内渠道", "匹配中文平台的公开高信号样本"],
  ["扫描海外渠道", "整理英文社区、视频与技术讨论"],
  ["归一化证据", "保留原文、日期、互动和来源状态"],
  ["生成结构化洞察", "连接共同主题、市场差异与渠道证据"],
] as const;

const ENGAGEMENT_LABELS: Record<string, string> = {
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

function compactNumber(value: number) {
  return new Intl.NumberFormat("zh-CN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function displayMetric(value: number | string) {
  if (typeof value === "string" && /[万kKmM]/.test(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? compactNumber(parsed) : String(value);
}

function statusLabel(status: string, hasItems: boolean) {
  if (hasItems) return "已采集";
  const labels: Record<string, string> = {
    blocked: "登录受阻",
    timeout: "采集超时",
    "no-results": "暂无结果",
    error: "接口异常",
    unreachable: "暂不可用",
  };
  return labels[status] || status || "状态未知";
}

function dateLabel(item: ResearchItem) {
  if (!item.publishedAt) return "日期未知";
  return item.publishedAt.replaceAll("-", ".");
}

function dateNote(item: ResearchItem) {
  if (item.dateConfidence === "platform_display_no_year") return "平台未显示年份";
  if (item.dateConfidence === "unknown") return "日期可信度未知";
  return "";
}

function SourceLogo({
  channel,
  size = "normal",
}: {
  channel: ResearchChannel;
  size?: "small" | "normal" | "large";
}) {
  return (
    <span
      className={`source-logo source-logo--${size}`}
      style={{ "--logo-color": channel.color } as React.CSSProperties}
    >
      <span aria-hidden="true">{channel.short.slice(0, 1)}</span>
      <img
        alt={`${channel.label} Logo`}
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
        src={channel.logo}
      />
    </span>
  );
}

function Highlight({
  children,
  terms,
}: {
  children: string;
  terms: string[];
}) {
  const useful = terms
    .map((term) => term.trim())
    .filter((term) => term.length >= 2)
    .slice(0, 10);
  if (!useful.length || !children) return <>{children}</>;
  const expression = new RegExp(
    `(${useful
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})`,
    "gi",
  );

  return (
    <>
      {children.split(expression).map((part, index) =>
        useful.some((term) => term.toLowerCase() === part.toLowerCase()) ? (
          <mark key={`${part}-${index}`}>{part}</mark>
        ) : (
          <Fragment key={`${part}-${index}`}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function EngagementRow({ engagement }: { engagement: Engagement }) {
  const entries = Object.entries(engagement)
    .filter(
      ([key, value]) =>
        ENGAGEMENT_LABELS[key] &&
        value !== null &&
        value !== undefined &&
        String(value) !== "0",
    )
    .slice(0, 4);

  if (!entries.length) {
    return <span className="muted-label">暂无平台互动数据</span>;
  }

  return (
    <div className="engagement-row">
      {entries.map(([key, value]) => (
        <span className="engagement-pill" key={key}>
          <strong>{displayMetric(value)}</strong>
          {ENGAGEMENT_LABELS[key]}
        </span>
      ))}
    </div>
  );
}

function EvidenceCard({
  channel,
  index,
  item,
  terms,
}: {
  channel: ResearchChannel;
  index: number;
  item: ResearchItem;
  terms: string[];
}) {
  const commentText = item.comments?.length
    ? item.comments
        .map((comment) =>
          typeof comment === "string"
            ? comment
            : JSON.stringify(comment, null, 2),
        )
        .join("\n\n")
    : "";
  const preview = item.snippet || item.whyRelevant || item.body || item.title;
  const storedText = item.body || item.snippet || item.title;

  return (
    <article className="evidence-card">
      <div className="evidence-card__topline">
        <span className="evidence-index">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="evidence-source" style={{ color: channel.color }}>
          {channel.short}
        </span>
        <span className="evidence-date">{dateLabel(item)}</span>
      </div>

      <h3>
        <Highlight terms={terms}>{item.title}</Highlight>
      </h3>

      <div className="evidence-byline">
        <span>{item.author || "作者未记录"}</span>
        {item.container && <span>· {item.container}</span>}
        {dateNote(item) && <i>{dateNote(item)}</i>}
      </div>

      <p className="evidence-preview">
        <Highlight terms={terms}>{preview}</Highlight>
      </p>

      <EngagementRow engagement={item.engagement} />

      <div className="evidence-card__actions">
        <details className="original-details">
          <summary>查看保存内容</summary>
          <div className="original-content">
            <div className="original-content__header">
              <div>
                <SourceLogo channel={channel} />
                <span>
                  <strong>{channel.label}</strong>
                  <small>缓存证据 · 未补写缺失内容</small>
                </span>
              </div>
              <span>点击页面外或再次点击标题关闭</span>
            </div>

            {item.whyRelevant && (
              <>
                <p className="original-label">相关性说明</p>
                <p className="context-note">{item.whyRelevant}</p>
              </>
            )}

            <p className="original-label">保存的原文或摘要</p>
            <pre>{storedText}</pre>

            {item.transcript && (
              <>
                <p className="original-label">视频转录</p>
                <pre>{item.transcript}</pre>
              </>
            )}

            {item.transcriptHighlights.length > 0 && (
              <>
                <p className="original-label">转录重点</p>
                <ul className="highlight-list">
                  {item.transcriptHighlights.map((highlight, highlightIndex) => (
                    <li key={`${item.id}-highlight-${highlightIndex}`}>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {commentText && (
              <>
                <p className="original-label">已保存评论</p>
                <pre>{commentText}</pre>
              </>
            )}
          </div>
        </details>

        {item.url && (
          <a href={item.url} target="_blank" rel="noreferrer">
            打开原帖 ↗
          </a>
        )}
      </div>
    </article>
  );
}

function ScanTile({
  channel,
  phase,
  index,
  scanning,
}: {
  channel: ResearchChannel;
  phase: number;
  index: number;
  scanning: boolean;
}) {
  const start = channel.market === "cn" ? 1 : 2;
  const scanStatus = !scanning
    ? "done"
    : phase < start
      ? "queued"
      : phase === start
        ? "scanning"
        : "done";

  return (
    <article
      className={`scan-tile scan-tile--${channel.market} is-${scanStatus}`}
      style={
        {
          "--channel-color": channel.color,
          "--tile-delay": `${index * 30}ms`,
        } as React.CSSProperties
      }
    >
      <span className="scan-tile__ring" aria-hidden="true" />
      <SourceLogo channel={channel} />
      <div className="scan-tile__body">
        <strong>{channel.label}</strong>
        <small>{channel.technique}</small>
      </div>
      <span className="scan-tile__state">
        {scanStatus === "queued"
          ? "QUEUED"
          : scanStatus === "scanning"
            ? "SCANNING"
            : channel.items.length
              ? `${channel.items.length} 条`
              : statusLabel(channel.status, false)}
      </span>
    </article>
  );
}

function MarketBadge({ market }: { market: Market | "both" }) {
  return (
    <span className={`market-badge market-badge--${market}`}>
      {market === "cn"
        ? "中国语境"
        : market === "global"
          ? "英文世界"
          : "双市场"}
    </span>
  );
}

function countFor(dataset: ResearchDataset, market: Market) {
  return dataset.channels
    .filter((channel) => channel.market === market)
    .reduce((sum, channel) => sum + channel.items.length, 0);
}

export function ResearchExplorer() {
  const [draftQuery, setDraftQuery] = useState(DEFAULT_QUERY);
  const [pendingQuery, setPendingQuery] = useState(DEFAULT_QUERY);
  const [activeQuery, setActiveQuery] = useState(DEFAULT_QUERY);
  const [dataset, setDataset] = useState(FULL_DATASET);
  const [runState, setRunState] = useState<RunState>("ready");
  const [phase, setPhase] = useState(SCAN_PHASES.length - 1);
  const [market, setMarket] = useState<Market | "all">("all");
  const [activeChannel, setActiveChannel] = useState("all");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");
  const [expandedChannels, setExpandedChannels] = useState<string[]>([]);
  const resultRef = useRef<HTMLElement>(null);

  const stats = datasetStats(dataset);
  const terms = useMemo(() => queryTerms(activeQuery), [activeQuery]);

  useEffect(() => {
    if (runState !== "scanning") return;

    const timer = window.setInterval(() => {
      setPhase((current) => {
        if (current < SCAN_PHASES.length - 1) return current + 1;

        window.clearInterval(timer);
        const next = loadResearchDataset(pendingQuery);
        const nextStats = datasetStats(next);
        window.setTimeout(() => {
          setDataset(next);
          setActiveQuery(pendingQuery);
          setRunState(nextStats.resultCount ? "ready" : "empty");
          setMarket("all");
          setActiveChannel("all");
          setExpandedChannels([]);
          resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 350);
        return current;
      });
    }, 520);

    return () => window.clearInterval(timer);
  }, [pendingQuery, runState]);

  const startSearch = (query: string) => {
    const next = query.trim() || DEFAULT_QUERY;
    setDraftQuery(next);
    setPendingQuery(next);
    setPhase(0);
    setRunState("scanning");
  };

  const marketChannels = useMemo(
    () =>
      dataset.channels.filter(
        (channel) => market === "all" || channel.market === market,
      ),
    [dataset, market],
  );

  const visibleChannels = useMemo(
    () =>
      marketChannels.filter(
        (channel) => activeChannel === "all" || channel.id === activeChannel,
      ),
    [activeChannel, marketChannels],
  );

  const toggleChannel = (id: string) => {
    setExpandedChannels((current) =>
      current.includes(id)
        ? current.filter((channel) => channel !== id)
        : [...current, id],
    );
  };

  const clearFilters = () => {
    setMarket("all");
    setActiveChannel("all");
    setSortMode("relevance");
  };

  return (
    <main>
      <header className="hero" id="top">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow--cn" aria-hidden="true" />
        <div className="hero-glow hero-glow--global" aria-hidden="true" />

        <nav className="topbar">
          <a className="wordmark" href="#top" aria-label="返回顶部">
            SIGNAL<span>/30</span>
          </a>
          <div className="topbar__meta">
            <span className="system-online">
              <i />
              RESEARCH DATA READY
            </span>
            <span>CN ↔ GLOBAL</span>
          </div>
        </nav>

        <section className="hero__content">
          <p className="hero__badge">DUAL-MARKET VOICE INTELLIGENCE</p>
          <h1>
            一个关键词，
            <br />
            <span>看见两侧真实声音。</span>
          </h1>
          <p className="hero__lede">
            把国内与英文世界的公开讨论放进同一张研究地图。
            从渠道覆盖、共同议题到原始证据，逐层看清 AI 陪伴产品体验。
          </p>

          <form
            className="search-console"
            onSubmit={(event) => {
              event.preventDefault();
              startSearch(draftQuery);
            }}
          >
            <span className="search-console__icon" aria-hidden="true">
              ⌕
            </span>
            <label className="sr-only" htmlFor="research-query">
              输入研究关键词
            </label>
            <input
              id="research-query"
              onChange={(event) => setDraftQuery(event.target.value)}
              placeholder="输入研究主题，例如 AI 陪伴产品 用户体验"
              value={draftQuery}
            />
            <span className="search-console__range">LAST 30 DAYS</span>
            <button type="submit">
              {runState === "scanning" ? (
                <>
                  <i className="spinner" />
                  SCANNING
                </>
              ) : (
                <>运行检索 ↗</>
              )}
            </button>
          </form>

          <div className="hero__suggestions">
            <span>试试</span>
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => startSearch(suggestion)}
                type="button"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        <section className="mission-strip" aria-label="检索执行状态">
          <div className="mission-strip__head">
            <div>
              <span>MISSION CONTROL</span>
              <strong>{runState === "scanning" ? pendingQuery : activeQuery}</strong>
            </div>
            <span className={`run-state run-state--${runState}`}>
              {runState === "scanning"
                ? `阶段 ${phase + 1}/${SCAN_PHASES.length}`
                : runState === "empty"
                  ? "NO MATCH"
                  : "SYNTHESIZED"}
            </span>
          </div>

          <div className="phase-grid">
            {SCAN_PHASES.map(([label, description], index) => {
              const state =
                runState !== "scanning" || phase > index
                  ? "complete"
                  : phase === index
                    ? "active"
                    : "pending";
              return (
                <div className={`phase-item is-${state}`} key={label}>
                  <span>{state === "complete" ? "✓" : index + 1}</span>
                  <div>
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="hero-metrics">
          <div>
            <strong>170</strong>
            <span>现有证据</span>
          </div>
          <div>
            <strong>22</strong>
            <span>尝试渠道</span>
          </div>
          <div>
            <strong>15</strong>
            <span>有效渠道</span>
          </div>
          <div>
            <strong>2</strong>
            <span>市场语境</span>
          </div>
        </div>
      </header>

      <section className="scan-section dark-section">
        <div className="dark-section__heading">
          <div>
            <p className="section-kicker">CHANNEL COVERAGE</p>
            <h2>每个渠道，都保留自己的语境。</h2>
          </div>
          <p>
            数量与互动只在平台内部解释。空结果和受阻渠道同样保留，
            让研究边界可见。
          </p>
        </div>

        {(["cn", "global"] as Market[]).map((side) => (
          <div className="scan-market" key={side}>
            <div className="scan-market__header">
              <span className={`market-dot market-dot--${side}`} />
              <strong>{side === "cn" ? "中国语境" : "英文世界"}</strong>
              <small>
                {FULL_DATASET.channels.filter((item) => item.market === side).length}{" "}
                个尝试渠道
              </small>
            </div>
            <div className="scan-grid">
              {FULL_DATASET.channels
                .filter((channel) => channel.market === side)
                .map((channel, index) => (
                  <ScanTile
                    channel={{
                      ...channel,
                      items:
                        dataset.channels.find((item) => item.id === channel.id)
                          ?.items || [],
                    }}
                    index={index}
                    key={channel.id}
                    phase={phase}
                    scanning={runState === "scanning"}
                  />
                ))}
            </div>
          </div>
        ))}
      </section>

      <section className="report-shell" ref={resultRef}>
        {runState === "empty" ? (
          <div className="empty-search">
            <span>NO CURATED SAMPLE</span>
            <h2>“{activeQuery}”暂时没有预置研究结果</h2>
            <p>
              当前版本不会用其他主题的数据替代它。可以尝试 AI companion apps、
              长期记忆、人格一致性、情感依赖或虚拟恋人。
            </p>
            <button onClick={() => startSearch(DEFAULT_QUERY)} type="button">
              返回完整 AI 陪伴报告
            </button>
          </div>
        ) : (
          <>
            <section className="overview-section section-shell">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">RESEARCH OVERVIEW</p>
                  <h2>从 170 条声音里，先看最重要的变化。</h2>
                </div>
                <p>
                  当前结果：{activeQuery}。英文侧覆盖 {dataset.rangeFrom} 至{" "}
                  {dataset.rangeTo}；国内侧为公开搜索页高信号样本。
                </p>
              </div>

              <div className="overview-grid">
                <article className="overview-lead">
                  <MarketBadge market="both" />
                  <p>一句话判断</p>
                  <h3>
                    AI 陪伴的竞争已经从“能不能聊天”，转向“能不能维持一段连续、
                    稳定且有边界的关系体验”。
                  </h3>
                  <div className="overview-lead__meta">
                    <span>查询：{activeQuery}</span>
                    <span>
                      更新：{new Date(dataset.collectedAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                </article>

                <div className="overview-stats">
                  <div>
                    <strong>{stats.resultCount}</strong>
                    <span>命中证据</span>
                  </div>
                  <div>
                    <strong>{stats.activeChannels}</strong>
                    <span>有效渠道</span>
                  </div>
                  <div>
                    <strong>{countFor(dataset, "cn")}</strong>
                    <span>国内结果</span>
                  </div>
                  <div>
                    <strong>{countFor(dataset, "global")}</strong>
                    <span>海外结果</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="insight-section section-shell">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">WHAT WE LEARNED</p>
                  <h2>四个影响产品留存的核心信号</h2>
                </div>
                <p>
                  每条结论都标记适用市场和证据渠道，避免把单个平台的热度当成市场共识。
                </p>
              </div>

              <div className="insight-grid">
                {dataset.insights.map((insight) => (
                  <article className="insight-card" key={insight.number}>
                    <div className="insight-card__top">
                      <span>{insight.number}</span>
                      <MarketBadge market={insight.market} />
                    </div>
                    <small>{insight.label}</small>
                    <h3>{insight.title}</h3>
                    <p>{insight.body}</p>
                    <div className="evidence-chips">
                      {insight.evidence.map((id) => {
                        const channel = FULL_DATASET.channels.find(
                          (item) => item.id === id,
                        );
                        return channel ? (
                          <span key={id}>
                            <SourceLogo channel={channel} size="small" />
                            {channel.short}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="comparison-section section-shell">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">CROSS-MARKET SYNTHESIS</p>
                  <h2>同一个问题，两种讲法。</h2>
                </div>
                <p>
                  把共同事实和叙事差异拆开，判断哪里是产品共性，哪里只是渠道表达方式不同。
                </p>
              </div>

              <div className="comparison-list">
                {dataset.comparisons.map((comparison) => (
                  <article className="comparison-card" key={comparison.number}>
                    <header>
                      <span>{comparison.number}</span>
                      <div>
                        <h3>{comparison.title}</h3>
                        <p>{comparison.common}</p>
                      </div>
                    </header>
                    <div className="comparison-card__markets">
                      <div className="comparison-side comparison-side--cn">
                        <small>中国语境</small>
                        <p>{comparison.cn}</p>
                      </div>
                      <div className="comparison-bridge" aria-hidden="true">
                        ↔
                      </div>
                      <div className="comparison-side comparison-side--global">
                        <small>英文世界</small>
                        <p>{comparison.global}</p>
                      </div>
                    </div>
                    <footer>
                      <strong>叙事温差</strong>
                      <p>{comparison.gap}</p>
                      <div className="evidence-chips">
                        {comparison.evidence.map((id) => {
                          const channel = FULL_DATASET.channels.find(
                            (item) => item.id === id,
                          );
                          return channel ? (
                            <span key={id}>
                              <SourceLogo channel={channel} size="small" />
                              {channel.short}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </footer>
                  </article>
                ))}
              </div>
            </section>

            <section className="evidence-section section-shell" id="evidence">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">EVIDENCE LIBRARY</p>
                  <h2>先选市场，再进入每个渠道。</h2>
                </div>
                <p>
                  原文、转录与评论均来自本轮缓存；缺失内容不补写，异常渠道不隐藏。
                </p>
              </div>

              <div className="explorer-toolbar">
                <div className="market-tabs" aria-label="按市场筛选">
                  {[
                    ["all", "全部市场"],
                    ["cn", "中国语境"],
                    ["global", "英文世界"],
                  ].map(([value, label]) => (
                    <button
                      className={market === value ? "active" : ""}
                      key={value}
                      onClick={() => {
                        setMarket(value as Market | "all");
                        setActiveChannel("all");
                      }}
                      type="button"
                    >
                      {label}
                      <span>
                        {value === "all"
                          ? stats.resultCount
                          : countFor(dataset, value as Market)}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="toolbar-row">
                  <div className="channel-tabs" aria-label="按渠道筛选">
                    <button
                      className={activeChannel === "all" ? "active" : ""}
                      onClick={() => setActiveChannel("all")}
                      type="button"
                    >
                      全部渠道
                    </button>
                    {marketChannels.map((channel) => (
                      <button
                        className={activeChannel === channel.id ? "active" : ""}
                        key={channel.id}
                        onClick={() => setActiveChannel(channel.id)}
                        type="button"
                      >
                        <SourceLogo channel={channel} size="small" />
                        {channel.short}
                        <span>{channel.items.length}</span>
                      </button>
                    ))}
                  </div>

                  <div className="sort-controls">
                    <label>
                      <span>渠道内排序</span>
                      <select
                        onChange={(event) =>
                          setSortMode(event.target.value as SortMode)
                        }
                        value={sortMode}
                      >
                        <option value="relevance">相关度</option>
                        <option value="time">时间</option>
                        <option value="heat">平台内热度</option>
                      </select>
                    </label>
                    <button onClick={clearFilters} type="button">
                      清除筛选
                    </button>
                  </div>
                </div>
              </div>

              <div className="evidence-layout">
                <aside className="channel-sidebar">
                  <p>CHANNEL INDEX</p>
                  {(["cn", "global"] as Market[]).map((side) => (
                    <div key={side}>
                      <strong>{side === "cn" ? "中国语境" : "英文世界"}</strong>
                      {dataset.channels
                        .filter((channel) => channel.market === side)
                        .map((channel) => (
                          <button
                            className={
                              activeChannel === channel.id ? "active" : ""
                            }
                            key={channel.id}
                            onClick={() => {
                              setMarket(side);
                              setActiveChannel(channel.id);
                              document
                                .getElementById(`channel-${channel.id}`)
                                ?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "start",
                                });
                            }}
                            type="button"
                          >
                            <SourceLogo channel={channel} size="small" />
                            <span>{channel.short}</span>
                            <b>{channel.items.length}</b>
                          </button>
                        ))}
                    </div>
                  ))}
                </aside>

                <div className="source-sections">
                  {visibleChannels.map((channel) => {
                    const orderedItems = sortItems(channel.items, sortMode);
                    const showAll =
                      activeChannel !== "all" ||
                      expandedChannels.includes(channel.id);
                    const items = showAll
                      ? orderedItems
                      : orderedItems.slice(0, 6);

                    return (
                      <section
                        className={`source-section source-section--${channel.market}`}
                        id={`channel-${channel.id}`}
                        key={channel.id}
                      >
                        <div className="source-section__header">
                          <div>
                            <SourceLogo channel={channel} size="large" />
                            <div>
                              <span className="source-section__market">
                                {channel.market === "cn"
                                  ? "中国语境"
                                  : "英文世界"}
                              </span>
                              <h2>{channel.label}</h2>
                              <p>{channel.technique}</p>
                            </div>
                          </div>
                          <div className="source-section__status">
                            <strong>{channel.items.length}</strong>
                            <span>
                              {statusLabel(
                                channel.status,
                                channel.items.length > 0,
                              )}
                            </span>
                          </div>
                        </div>

                        {channel.items.length ? (
                          <>
                            <div className="channel-note">
                              <span
                                style={{ background: channel.color }}
                                aria-hidden="true"
                              />
                              <p>
                                本区互动量只用于理解 {channel.label} 内部热度，
                                不与其他平台直接比较。
                              </p>
                            </div>

                            <div className="evidence-grid">
                              {items.map((item, index) => (
                                <EvidenceCard
                                  channel={channel}
                                  index={index}
                                  item={item}
                                  key={`${channel.id}-${item.id}`}
                                  terms={terms}
                                />
                              ))}
                            </div>

                            {activeChannel === "all" &&
                              channel.items.length > 6 && (
                                <button
                                  className="load-more"
                                  onClick={() => toggleChannel(channel.id)}
                                  type="button"
                                >
                                  {showAll
                                    ? `收起 ${channel.label}`
                                    : `展开本渠道全部 ${channel.items.length} 条`}
                                </button>
                              )}
                          </>
                        ) : (
                          <div className="channel-empty">
                            <div>
                              <span>STATUS</span>
                              <strong>
                                {statusLabel(channel.status, false)}
                              </strong>
                            </div>
                            <p>
                              {channel.detail ||
                                "本轮没有保存到该渠道的公开结果。"}
                            </p>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="method-section section-shell">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">METHOD & LIMITS</p>
                  <h2>把研究边界，也放进报告里。</h2>
                </div>
                <p>透明呈现数据来源、失败渠道和时间范围，避免过度解读。</p>
              </div>
              <div className="method-grid">
                <article>
                  <span>01</span>
                  <h3>两种采集路径</h3>
                  <p>
                    英文侧来自 last30days 运行缓存；国内侧复用公开搜索结果页，
                    未读取或导出账户凭据。
                  </p>
                </article>
                <article>
                  <span>02</span>
                  <h3>时间范围不同</h3>
                  <p>
                    英文侧严格对应报告窗口；国内平台可能返回历史高相关内容，
                    页面逐条保留日期可信度。
                  </p>
                </article>
                <article>
                  <span>03</span>
                  <h3>异常同样是结果</h3>
                  <p>
                    超时、无结果、登录受阻和接口异常均保留在渠道雷达中，
                    不把缺失数据误写成市场沉默。
                  </p>
                </article>
              </div>
              <p className="scope-note">{dataset.scopeNote}</p>
            </section>
          </>
        )}
      </section>

      <footer>
        <div>
          <span className="wordmark">
            SIGNAL<span>/30</span>
          </span>
          <p>AI 陪伴产品 · 双市场多渠道公开讨论档案</p>
        </div>
        <div className="footer-note">
          互动量用于判断平台内讨论热度，不代表观点真实性或跨平台可比性。
        </div>
      </footer>
    </main>
  );
}
