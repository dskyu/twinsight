"use client";

import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought";
import { Canvas } from "@/components/ai-elements/canvas";
import { Edge as AgentEdge } from "@/components/ai-elements/edge";
import {
  Node as AgentNode,
  NodeContent,
  NodeDescription,
  NodeHeader,
  NodeTitle,
} from "@/components/ai-elements/node";
import {
  ArrowUpRight,
  Bot,
  Check,
  ChevronRight,
  CircleDot,
  Command,
  FileSearch,
  Globe2,
  Languages,
  Link2,
  LoaderCircle,
  MousePointerClick,
  Pause,
  Play,
  Radar,
  RefreshCw,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  Workflow,
  Zap,
} from "lucide-react";
import type { Edge, Node, NodeProps } from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type RunState = "idle" | "running" | "complete";

type ScoutNodeData = {
  accent: "cyan" | "violet" | "amber" | "merge" | "query";
  eyebrow: string;
  label: string;
  description: string;
  status: "waiting" | "active" | "complete";
  progress: number;
  metrics?: string;
};

type ScoutFlowNode = Node<ScoutNodeData, "scout">;

const PHASES = [
  {
    label: "拆解双语关键词",
    description: "扩展中文、英文、产品别名与行业术语",
    chips: ["AI Agent", "智能体", "Agentic AI"],
  },
  {
    label: "扫描国内平台",
    description: "微博、B站、知乎、公众号与产业媒体",
    chips: ["微博", "B站", "知乎", "36氪"],
  },
  {
    label: "扫描全球平台",
    description: "Reddit、YouTube、Hacker News 与 X",
    chips: ["Reddit", "YouTube", "Hacker News", "X"],
  },
  {
    label: "Playwright 交互式补采",
    description: "接管搜索不可见、依赖 JavaScript 或需要页面交互的公开渠道",
    chips: ["小红书", "微信公众号", "X Latest"],
  },
  {
    label: "跨市场事件配对",
    description: "识别同一事件，聚合转载并消除重复信号",
    chips: ["12 paired", "7 unique"],
  },
  {
    label: "生成 Twinsight",
    description: "提取共识、分歧、叙事差异与弱信号",
    chips: ["4 insights", "38 sources"],
  },
];

const DOMESTIC_SIGNALS = [
  {
    platform: "微博",
    time: "12 min",
    title: "“智能体下线”引发 Bot 与 Agent 的概念争论",
    tone: "讨论升温",
    color: "cyan",
  },
  {
    platform: "B站",
    time: "26 min",
    title: "WorkBuddy 与任务型 Agent 的实操内容增长",
    tone: "实用导向",
    color: "cyan",
  },
  {
    platform: "小红书",
    time: "41 min",
    title: "个人工作流 Agent 的真实使用体验持续出现",
    tone: "Browser Scout",
    color: "cyan",
    collector: "PLAYWRIGHT",
  },
];

const GLOBAL_SIGNALS = [
  {
    platform: "Reddit",
    time: "8 min",
    title: "长任务可靠性与权限边界成为高频争议",
    tone: "谨慎乐观",
    color: "violet",
  },
  {
    platform: "Hacker News",
    time: "33 min",
    title: "开发者更关注可观测性、成本和开放协议",
    tone: "工程导向",
    color: "violet",
  },
  {
    platform: "X Latest",
    time: "48 min",
    title: "Computer Use 与多 Agent 实时演示快速扩散",
    tone: "Browser Scout",
    color: "violet",
    collector: "PLAYWRIGHT",
  },
];

const BROWSER_CHANNELS = [
  { channel: "小红书", action: "DOM 互动", result: "6 signals" },
  { channel: "微信公众号", action: "JS 渲染", result: "4 signals" },
  { channel: "X Latest", action: "滚动采样", result: "5 signals" },
];

const INSIGHTS = [
  {
    index: "01",
    label: "GLOBAL CONSENSUS",
    title: "从“会聊天”转向“能交付”",
    body: "国内外都在重新定义 Agent：真正的门槛是长任务、工具执行与可验收结果。",
    accent: "lime",
  },
  {
    index: "02",
    label: "CHINA SIGNAL",
    title: "办公入口与合规并行",
    body: "中国讨论更集中于超级入口、企业部署，以及陪伴型 Bot 与任务型 Agent 的分流。",
    accent: "cyan",
  },
  {
    index: "03",
    label: "GLOBAL SIGNAL",
    title: "可靠性先于自主性",
    body: "海外开发者社区更频繁讨论权限、沙箱、审计和 Agent 失控后的责任边界。",
    accent: "violet",
  },
  {
    index: "04",
    label: "NARRATIVE GAP",
    title: "效率叙事 vs. 安全叙事",
    body: "国内媒体更强调产业落地，海外社区更强调风险；两侧最终都指向可控执行。",
    accent: "amber",
  },
];

function statusFor(phase: number, target: number) {
  if (phase > target) return "complete" as const;
  if (phase === target) return "active" as const;
  return "waiting" as const;
}

function ScoutNode({ data }: NodeProps<ScoutFlowNode>) {
  const isActive = data.status === "active";
  const isComplete = data.status === "complete";

  return (
    <AgentNode
      className={`tw-node tw-node--${data.accent} ${
        isActive ? "is-active" : ""
      } ${isComplete ? "is-complete" : ""}`}
      handles={{ source: data.accent !== "merge", target: data.accent !== "query" }}
    >
      <NodeHeader className="tw-node__header">
        <div className="tw-node__eyebrow">
          {isActive ? (
            <LoaderCircle className="tw-spin" size={13} />
          ) : isComplete ? (
            <Check size={13} />
          ) : (
            <CircleDot size={13} />
          )}
          {data.eyebrow}
        </div>
        <NodeTitle className="tw-node__title">{data.label}</NodeTitle>
        <NodeDescription className="tw-node__description">
          {data.description}
        </NodeDescription>
      </NodeHeader>
      <NodeContent className="tw-node__content">
        <div className="tw-node__progress-track">
          <span style={{ width: `${data.progress}%` }} />
        </div>
        <div className="tw-node__meta">
          <span>{data.status === "waiting" ? "Queued" : `${data.progress}%`}</span>
          {data.metrics && <span>{data.metrics}</span>}
        </div>
      </NodeContent>
    </AgentNode>
  );
}

const nodeTypes = { scout: ScoutNode };
const edgeTypes = { signal: AgentEdge.Animated };

function SignalCard({
  signal,
  side,
  visible,
}: {
  signal: (typeof DOMESTIC_SIGNALS)[number];
  side: "cn" | "global";
  visible: boolean;
}) {
  return (
    <article
      className={`signal-card signal-card--${side} ${
        visible ? "is-visible" : ""
      }`}
    >
      <div className="signal-card__top">
        <span className="signal-card__platform">{signal.platform}</span>
        <span className="signal-card__meta">
          {"collector" in signal && signal.collector ? (
            <i>{signal.collector}</i>
          ) : null}
          {signal.time}
        </span>
      </div>
      <h3>{signal.title}</h3>
      <div className="signal-card__footer">
        <span>{signal.tone}</span>
        <ArrowUpRight size={15} />
      </div>
    </article>
  );
}

export default function Home() {
  const [query, setQuery] = useState("AI Agent");
  const [activeQuery, setActiveQuery] = useState("AI Agent");
  const [runState, setRunState] = useState<RunState>("running");
  const [phase, setPhase] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [selectedInsight, setSelectedInsight] = useState(0);
  const hasAutoStarted = useRef(false);

  useEffect(() => {
    if (runState !== "running") return;

    const timer = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);

    const progression = window.setInterval(() => {
      setPhase((current) => {
        if (current >= PHASES.length - 1) {
          window.clearInterval(progression);
          window.setTimeout(() => setRunState("complete"), 500);
          return current;
        }
        return current + 1;
      });
    }, 1150);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(progression);
    };
  }, [runState, activeQuery]);

  useEffect(() => {
    if (hasAutoStarted.current) return;
    hasAutoStarted.current = true;
    setElapsed(0);
  }, []);

  const startRun = useCallback(() => {
    const nextQuery = query.trim() || "AI Agent";
    setActiveQuery(nextQuery);
    setQuery(nextQuery);
    setPhase(0);
    setElapsed(0);
    setSelectedInsight(0);
    setRunState("running");
  }, [query]);

  const nodes = useMemo<ScoutFlowNode[]>(() => {
    const queryProgress = Math.min(100, (phase + 1) * 34);
    const cnProgress = phase < 1 ? 0 : Math.min(100, (phase - 0.6) * 48);
    const globalProgress = phase < 2 ? 0 : Math.min(100, (phase - 1.6) * 48);
    const browserProgress = phase < 3 ? 0 : Math.min(100, (phase - 2.6) * 48);
    const mergeProgress = phase < 4 ? 0 : Math.min(100, (phase - 3.6) * 72);

    return [
      {
        id: "query",
        type: "scout",
        position: { x: 20, y: 230 },
        data: {
          accent: "query",
          eyebrow: "ORCHESTRATOR",
          label: "Twinsight",
          description: activeQuery,
          status: statusFor(phase, 0),
          progress: queryProgress,
          metrics: "30 DAYS",
        },
      },
      {
        id: "china",
        type: "scout",
        position: { x: 370, y: 28 },
        data: {
          accent: "cyan",
          eyebrow: "CHINA SCOUT",
          label: "国内信号",
          description: "中文语义与本地平台",
          status: statusFor(phase, 1),
          progress: cnProgress,
          metrics: phase >= 2 ? "19 SIGNALS" : undefined,
        },
      },
      {
        id: "global",
        type: "scout",
        position: { x: 370, y: 222 },
        data: {
          accent: "violet",
          eyebrow: "GLOBAL SCOUT",
          label: "Global signals",
          description: "English discourse & communities",
          status: statusFor(phase, 2),
          progress: globalProgress,
          metrics: phase >= 3 ? "19 SIGNALS" : undefined,
        },
      },
      {
        id: "browser",
        type: "scout",
        position: { x: 370, y: 416 },
        data: {
          accent: "amber",
          eyebrow: "BROWSER SCOUT · PLAYWRIGHT",
          label: "交互式补采",
          description: "动态页面 · 页面交互 · 授权会话",
          status: statusFor(phase, 3),
          progress: browserProgress,
          metrics: phase >= 4 ? "15 RESCUED" : undefined,
        },
      },
      {
        id: "merge",
        type: "scout",
        position: { x: 805, y: 230 },
        data: {
          accent: "merge",
          eyebrow: "TWIN MERGE",
          label: "跨域综合",
          description: "配对事件 · 对照叙事",
          status: statusFor(phase, 4),
          progress: mergeProgress,
          metrics: phase >= 5 ? "12 PAIRS" : undefined,
        },
      },
    ];
  }, [activeQuery, phase]);

  const edges = useMemo<Edge[]>(
    () => [
      {
        id: "query-cn",
        source: "query",
        target: "china",
        type: "signal",
        style: { stroke: "#30d8dd", strokeWidth: 1.6, opacity: phase >= 0 ? 1 : 0.25 },
      },
      {
        id: "query-global",
        source: "query",
        target: "global",
        type: "signal",
        style: { stroke: "#8f7cff", strokeWidth: 1.6, opacity: phase >= 0 ? 1 : 0.25 },
      },
      {
        id: "query-browser",
        source: "query",
        target: "browser",
        type: "signal",
        style: { stroke: "#f2ab3d", strokeWidth: 1.6, opacity: phase >= 0 ? 1 : 0.25 },
      },
      {
        id: "cn-merge",
        source: "china",
        target: "merge",
        type: "signal",
        style: { stroke: "#30d8dd", strokeWidth: 1.6, opacity: phase >= 1 ? 1 : 0.2 },
      },
      {
        id: "global-merge",
        source: "global",
        target: "merge",
        type: "signal",
        style: { stroke: "#8f7cff", strokeWidth: 1.6, opacity: phase >= 2 ? 1 : 0.2 },
      },
      {
        id: "browser-merge",
        source: "browser",
        target: "merge",
        type: "signal",
        style: { stroke: "#f2ab3d", strokeWidth: 1.6, opacity: phase >= 3 ? 1 : 0.2 },
      },
    ],
    [phase]
  );

  const completedPhases =
    runState === "complete" ? PHASES.length : Math.min(PHASES.length, phase + 1);

  return (
    <main className="tw-app">
      <div className="tw-grid" aria-hidden="true" />
      <div className="tw-aurora tw-aurora--left" aria-hidden="true" />
      <div className="tw-aurora tw-aurora--right" aria-hidden="true" />

      <header className="tw-header">
        <a className="tw-brand" href="#top" aria-label="Twinsight 首页">
          <span className="tw-brand__mark">
            <span />
            <span />
          </span>
          <span className="tw-brand__name">twinsight</span>
          <span className="tw-brand__version">α / 01</span>
        </a>
        <div className="tw-header__meta">
          <span className="tw-live">
            <span />
            SYSTEM ONLINE
          </span>
          <span>INTERACTIVE PROTOTYPE</span>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero__badge">
          <Radar size={14} />
          DUAL-MARKET INTELLIGENCE
        </div>
        <h1>
          One query.
          <br />
          <span>Two worlds of insight.</span>
        </h1>
        <p className="hero__copy">
          同时扫描国内与海外平台，配对同一事件、比较不同叙事，
          <br className="desktop-only" />
          把过去 30 天的噪音压缩成真正值得关注的信号。
        </p>

        <form
          className="search-console"
          onSubmit={(event) => {
            event.preventDefault();
            startRun();
          }}
        >
          <Search aria-hidden="true" size={19} />
          <label className="sr-only" htmlFor="research-query">
            输入研究主题
          </label>
          <input
            id="research-query"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search any topic across China + Global..."
            value={query}
          />
          <div className="search-console__window">
            <Timer size={14} />
            LAST 30 DAYS
          </div>
          <button type="submit" disabled={runState === "running"}>
            {runState === "running" ? (
              <>
                <LoaderCircle className="tw-spin" size={16} />
                RUNNING
              </>
            ) : (
              <>
                <Zap size={16} />
                RUN TWINSIGHT
              </>
            )}
          </button>
        </form>

        <div className="hero__suggestions">
          <span>TRY</span>
          {["AI Agent", "具身智能", "AI Coding", "Spatial Computing"].map(
            (suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setQuery(suggestion);
                  setActiveQuery(suggestion);
                  setPhase(0);
                  setElapsed(0);
                  setRunState("running");
                }}
                type="button"
              >
                {suggestion}
              </button>
            )
          )}
        </div>
      </section>

      <section className="mission-shell" aria-label="Twinsight Agent 运行界面">
        <div className="mission-bar">
          <div className="mission-bar__title">
            <Command size={15} />
            MISSION CONTROL
            <span>/</span>
            <strong>{activeQuery}</strong>
          </div>
          <div className="mission-bar__actions">
            <span className={`run-pill run-pill--${runState}`}>
              {runState === "running" ? (
                <LoaderCircle className="tw-spin" size={12} />
              ) : (
                <Check size={12} />
              )}
              {runState === "running" ? "SCANNING" : "SYNTHESIZED"}
            </span>
            <span>{elapsed.toString().padStart(2, "0")}s</span>
            <button
              aria-label={runState === "running" ? "暂停演示" : "重新运行"}
              onClick={() => {
                if (runState === "running") {
                  setRunState("idle");
                } else {
                  startRun();
                }
              }}
              type="button"
            >
              {runState === "running" ? <Pause size={14} /> : <RefreshCw size={14} />}
            </button>
          </div>
        </div>

        <div className="mission-layout">
          <div className="agent-canvas">
            <div className="agent-canvas__legend">
              <span>
                <i className="cyan" /> China
              </span>
              <span>
                <i className="violet" /> Global
              </span>
              <span>
                <i className="amber" /> Playwright
              </span>
              <span>
                <i className="lime" /> Synthesis
              </span>
            </div>
            <Canvas
              edges={edges}
              edgeTypes={edgeTypes}
              elementsSelectable={false}
              fitViewOptions={{ padding: 0.12 }}
              maxZoom={1}
              minZoom={0.66}
              nodes={nodes}
              nodeTypes={nodeTypes}
              nodesConnectable={false}
              nodesDraggable={false}
              panOnScroll={false}
              proOptions={{ hideAttribution: true }}
              zoomOnPinch={false}
              zoomOnScroll={false}
            />
            <div className="agent-canvas__scanline" aria-hidden="true" />
          </div>

          <aside className="trace-panel">
            <div className="trace-panel__header">
              <div>
                <span>LIVE TRACE</span>
                <strong>{completedPhases}/{PHASES.length} stages</strong>
              </div>
              <Workflow size={17} />
            </div>
            <div className="trace-panel__progress">
              <span
                style={{
                  width: `${
                    runState === "complete"
                      ? 100
                      : Math.max(8, (completedPhases / PHASES.length) * 100)
                  }%`,
                }}
              />
            </div>

            <ChainOfThought className="trace-steps" defaultOpen>
              <ChainOfThoughtHeader>执行轨迹</ChainOfThoughtHeader>
              <ChainOfThoughtContent>
                {PHASES.map((item, index) => (
                  <ChainOfThoughtStep
                    description={item.description}
                    icon={
                      index === 0
                        ? Languages
                        : index === 3
                          ? MousePointerClick
                          : index === 4
                            ? Link2
                            : index === 5
                            ? Sparkles
                            : FileSearch
                    }
                    key={item.label}
                    label={item.label}
                    status={
                      phase > index || runState === "complete"
                        ? "complete"
                        : phase === index && runState === "running"
                          ? "active"
                          : "pending"
                    }
                  >
                    <ChainOfThoughtSearchResults>
                      {item.chips.map((chip) => (
                        <ChainOfThoughtSearchResult key={chip}>
                          {chip}
                        </ChainOfThoughtSearchResult>
                      ))}
                    </ChainOfThoughtSearchResults>
                  </ChainOfThoughtStep>
                ))}
              </ChainOfThoughtContent>
            </ChainOfThought>

            <div className="trace-panel__note">
              <ShieldCheck size={15} />
              展示的是可审计动作摘要，不暴露模型内部推理。
            </div>

            <div className={`browser-handoff ${phase >= 3 ? "is-live" : ""}`}>
              <div className="browser-handoff__header">
                <span>
                  <ScanSearch size={14} />
                  PLAYWRIGHT FALLBACK
                </span>
                <i>{phase >= 3 ? "ACTIVE" : "STANDBY"}</i>
              </div>
              {BROWSER_CHANNELS.map((item) => (
                <div className="browser-handoff__row" key={item.channel}>
                  <strong>{item.channel}</strong>
                  <span>{item.action}</span>
                  <small>{phase >= 4 ? item.result : "queued"}</small>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="signal-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">LIVE SIGNAL FEED</span>
            <h2>两侧世界，正在同时发声。</h2>
          </div>
          <div className="section-heading__stats">
            <span>
              <strong>{phase >= 3 ? "53" : "—"}</strong> signals
            </span>
            <span>
              <strong>{phase >= 4 ? "12" : "—"}</strong> paired
            </span>
            <span>
              <strong>10</strong> platforms
            </span>
          </div>
        </div>

        <div className="signal-grid">
          <div className="signal-column signal-column--cn">
            <div className="signal-column__header">
              <span>
                <Globe2 size={16} /> 中国语境
              </span>
              <small>CHINA / UTC+8</small>
            </div>
            {DOMESTIC_SIGNALS.map((signal, index) => (
              <SignalCard
                key={signal.title}
                side="cn"
                signal={signal}
                visible={phase >= 1 + index * 0.5}
              />
            ))}
          </div>

          <div className="signal-match">
            <div className="signal-match__orb">
              <span />
              <Bot size={23} />
            </div>
            <span className="signal-match__label">TWIN MATCH</span>
            {[0, 1, 2].map((item) => (
              <div
                className={`match-line ${phase >= 3 ? "is-visible" : ""}`}
                key={item}
                style={{ top: `${132 + item * 144}px` }}
              >
                <span />
                <i>{item === 0 ? "同一事件" : item === 1 ? "共同主题" : "叙事差异"}</i>
                <span />
              </div>
            ))}
          </div>

          <div className="signal-column signal-column--global">
            <div className="signal-column__header">
              <span>
                <Globe2 size={16} /> Global discourse
              </span>
              <small>GLOBAL / MULTI-TZ</small>
            </div>
            {GLOBAL_SIGNALS.map((signal, index) => (
              <SignalCard
                key={signal.title}
                side="global"
                signal={signal}
                visible={phase >= 2 + index * 0.5}
              />
            ))}
          </div>
        </div>
      </section>

      <section className={`insight-section ${phase >= 5 ? "is-ready" : ""}`}>
        <div className="section-heading section-heading--insight">
          <div>
            <span className="section-kicker">CROSS-MARKET SYNTHESIS</span>
            <h2>不是更多信息，是更少盲区。</h2>
          </div>
          <span className="confidence">
            <ShieldCheck size={14} />
            CONFIDENCE 87%
          </span>
        </div>

        <div className="insight-layout">
          <div className="insight-tabs" role="tablist" aria-label="综合洞察">
            {INSIGHTS.map((insight, index) => (
              <button
                aria-selected={selectedInsight === index}
                className={selectedInsight === index ? "is-selected" : ""}
                key={insight.index}
                onClick={() => setSelectedInsight(index)}
                role="tab"
                type="button"
              >
                <span>{insight.index}</span>
                <div>
                  <small>{insight.label}</small>
                  <strong>{insight.title}</strong>
                </div>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>

          <article className={`insight-focus accent-${INSIGHTS[selectedInsight].accent}`}>
            <div className="insight-focus__top">
              <span>{INSIGHTS[selectedInsight].label}</span>
              <Sparkles size={18} />
            </div>
            <div>
              <span className="insight-focus__index">
                {INSIGHTS[selectedInsight].index}
              </span>
              <h3>{INSIGHTS[selectedInsight].title}</h3>
              <p>{INSIGHTS[selectedInsight].body}</p>
            </div>
            <div className="insight-focus__sources">
              <span>Evidence</span>
              <div>
                <a href="https://weibo.com" rel="noreferrer" target="_blank">
                  weibo.com <ArrowUpRight size={12} />
                </a>
                <a href="https://www.reddit.com" rel="noreferrer" target="_blank">
                  reddit.com <ArrowUpRight size={12} />
                </a>
                <a href="https://news.ycombinator.com" rel="noreferrer" target="_blank">
                  hacker news <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="final-cta">
        <div className="final-cta__mark" aria-hidden="true">
          <span>T</span>
          <span>W</span>
        </div>
        <div>
          <span className="section-kicker">SEE BOTH SIDES</span>
          <h2>世界不是单一时间线。</h2>
          <p>Twinsight 让每次搜索都拥有双重视角。</p>
        </div>
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            window.setTimeout(startRun, 450);
          }}
          type="button"
        >
          <Play size={15} />
          RUN ANOTHER SEARCH
        </button>
      </section>

      <footer className="tw-footer">
        <span>TWINSIGHT © 2026</span>
        <span>DEMO DATA · SEARCH + PLAYWRIGHT PROTOTYPE</span>
        <span>CHINA ↔ GLOBAL ↔ BROWSER</span>
      </footer>
    </main>
  );
}
