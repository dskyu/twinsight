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
import { ChannelChip } from "@/components/twinsight/channel-chip";
import { ChannelScanGrid } from "@/components/twinsight/channel-scan-grid";
import { PairDeck } from "@/components/twinsight/pair-deck";
import { SignalCard } from "@/components/twinsight/signal-card";
import { CHANNELS, PLAYWRIGHT_CHANNELS, channelsBy } from "@/lib/twinsight/channels";
import { DATASETS, isCuratedQuery, resolveDataset } from "@/lib/twinsight/datasets";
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
  TriangleAlert,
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

const PHASE_COUNT = 6;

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
      className={`tw-node tw-node--${data.accent} ${isActive ? "is-active" : ""} ${
        isComplete ? "is-complete" : ""
      }`}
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

export default function Home() {
  const [query, setQuery] = useState("AI Agent");
  const [activeQuery, setActiveQuery] = useState("AI Agent");
  const [runState, setRunState] = useState<RunState>("running");
  const [phase, setPhase] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [selectedInsight, setSelectedInsight] = useState(0);
  const hasAutoStarted = useRef(false);

  const dataset = useMemo(() => resolveDataset(activeQuery), [activeQuery]);
  const curated = useMemo(() => isCuratedQuery(activeQuery), [activeQuery]);

  const cnChannels = useMemo(() => channelsBy("cn"), []);
  const globalChannels = useMemo(() => channelsBy("global"), []);

  const phases = useMemo(
    () => [
      {
        label: "拆解双语关键词",
        description: "扩展中文、英文、产品别名与行业术语",
        chips: [dataset.query, dataset.queryEn, "近 30 天"],
      },
      {
        label: "扫描国内平台",
        description: `${cnChannels.length} 个中文渠道并行检索`,
        chips: cnChannels.map((channel) => channel.name),
      },
      {
        label: "扫描全球平台",
        description: `${globalChannels.length} 个英文渠道并行检索`,
        chips: globalChannels.map((channel) => channel.name),
      },
      {
        label: "Playwright 交互式补采",
        description: "接管依赖 JavaScript 或需要页面交互的公开渠道",
        chips: PLAYWRIGHT_CHANNELS.map((channel) => channel.name),
      },
      {
        label: "跨市场事件配对",
        description: "识别同一事件，聚合转载并消除重复信号",
        chips: [
          `${dataset.pairs.length} paired`,
          `${dataset.cnSignals.length + dataset.globalSignals.length} signals`,
        ],
      },
      {
        label: "生成 Twinsight",
        description: "提取共识、分歧、叙事差异与弱信号",
        chips: [`${dataset.insights.length} insights`, `${CHANNELS.length} sources`],
      },
    ],
    [cnChannels, dataset, globalChannels],
  );

  useEffect(() => {
    if (runState !== "running") return;

    const timer = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);

    const progression = window.setInterval(() => {
      setPhase((current) => Math.min(current + 1, PHASE_COUNT - 1));
    }, 1150);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(progression);
    };
  }, [runState, activeQuery]);

  // Settle into the complete state once the last phase has been on screen for
  // a beat. Kept separate so the timeout is cleared when a new run starts.
  useEffect(() => {
    if (runState !== "running" || phase < PHASE_COUNT - 1) return;

    const settle = window.setTimeout(() => setRunState("complete"), 600);

    return () => window.clearTimeout(settle);
  }, [phase, runState]);

  useEffect(() => {
    if (hasAutoStarted.current) return;
    hasAutoStarted.current = true;
    setElapsed(0);
  }, []);

  const runQuery = useCallback((nextQuery: string) => {
    const trimmed = nextQuery.trim() || "AI Agent";
    setActiveQuery(trimmed);
    setQuery(trimmed);
    setPhase(0);
    setElapsed(0);
    setSelectedInsight(0);
    setRunState("running");
  }, []);

  const startRun = useCallback(() => runQuery(query), [query, runQuery]);

  const totalYield = useMemo(
    () => Object.values(dataset.yields).reduce((sum, count) => sum + count, 0),
    [dataset],
  );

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
          description: `${cnChannels.length} 渠道 · 中文语义`,
          status: statusFor(phase, 1),
          progress: cnProgress,
          metrics: phase >= 2 ? `${dataset.cnSignals.length} SIGNALS` : undefined,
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
          description: `${globalChannels.length} channels · English`,
          status: statusFor(phase, 2),
          progress: globalProgress,
          metrics: phase >= 3 ? `${dataset.globalSignals.length} SIGNALS` : undefined,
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
          metrics: phase >= 4 ? `${PLAYWRIGHT_CHANNELS.length} CHANNELS` : undefined,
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
          metrics: phase >= 5 ? `${dataset.pairs.length} PAIRS` : undefined,
        },
      },
    ];
  }, [activeQuery, cnChannels, dataset, globalChannels, phase]);

  const edges = useMemo<Edge[]>(
    () => [
      {
        id: "query-cn",
        source: "query",
        target: "china",
        type: "signal",
        style: { stroke: "#30d8dd", strokeWidth: 1.6, opacity: 1 },
      },
      {
        id: "query-global",
        source: "query",
        target: "global",
        type: "signal",
        style: { stroke: "#8f7cff", strokeWidth: 1.6, opacity: 1 },
      },
      {
        id: "query-browser",
        source: "query",
        target: "browser",
        type: "signal",
        style: { stroke: "#f2ab3d", strokeWidth: 1.6, opacity: 1 },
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
    [phase],
  );

  const completedPhases =
    runState === "complete" ? PHASE_COUNT : Math.min(PHASE_COUNT, phase + 1);
  const pairedIds = useMemo(
    () => new Set(dataset.pairs.map((pair) => pair.id)),
    [dataset],
  );
  const activeInsight = dataset.insights[selectedInsight] ?? dataset.insights[0];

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
          同时扫描 {CHANNELS.length} 个国内与海外渠道，配对同一事件、比较不同叙事，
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
          {DATASETS.map((item) => (
            <button
              className={activeQuery === item.query ? "is-active" : ""}
              key={item.id}
              onClick={() => runQuery(item.query)}
              type="button"
            >
              {item.query}
            </button>
          ))}
        </div>

        <div className="hero__channels" aria-label="覆盖渠道">
          {CHANNELS.map((channel) => (
            <ChannelChip id={channel.id} key={channel.id} size={30} />
          ))}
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

        {!curated && (
          <div className="fallback-note">
            <TriangleAlert size={14} />
            「{activeQuery}」没有预置样本，下面展示的是 {dataset.query} 的演示数据。
          </div>
        )}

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
                <strong>
                  {completedPhases}/{PHASE_COUNT} stages
                </strong>
              </div>
              <Workflow size={17} />
            </div>
            <div className="trace-panel__progress">
              <span
                style={{
                  width: `${
                    runState === "complete"
                      ? 100
                      : Math.max(8, (completedPhases / PHASE_COUNT) * 100)
                  }%`,
                }}
              />
            </div>

            <ChainOfThought className="trace-steps" defaultOpen>
              <ChainOfThoughtHeader>执行轨迹</ChainOfThoughtHeader>
              <ChainOfThoughtContent>
                {phases.map((item, index) => (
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
              {PLAYWRIGHT_CHANNELS.map((channel) => (
                <div className="browser-handoff__row" key={channel.id}>
                  <ChannelChip id={channel.id} size={22} />
                  <strong>{channel.name}</strong>
                  <span>{channel.technique}</span>
                  <small>
                    {phase >= 4 ? `${dataset.yields[channel.id] ?? 0} signals` : "queued"}
                  </small>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <ChannelScanGrid dataset={dataset} phase={phase} />

      <section className="signal-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">LIVE SIGNAL FEED</span>
            <h2>两侧世界，正在同时发声。</h2>
          </div>
          <div className="section-heading__stats">
            <span>
              <strong>{phase >= 3 ? totalYield : "—"}</strong> signals
            </span>
            <span>
              <strong>{phase >= 4 ? dataset.pairs.length : "—"}</strong> paired
            </span>
            <span>
              <strong>{CHANNELS.length}</strong> platforms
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
            {dataset.cnSignals.map((signal, index) => (
              <SignalCard
                index={index}
                key={signal.id}
                paired={Boolean(signal.pairId && pairedIds.has(signal.pairId))}
                query={dataset.query}
                side="cn"
                signal={signal}
                visible={phase >= 1}
              />
            ))}
          </div>

          <div className="signal-match">
            <div className="signal-match__orb">
              <span />
              <Bot size={23} />
            </div>
            <span className="signal-match__label">TWIN MATCH</span>
            {dataset.pairs.map((pair, index) => (
              <div
                className={`match-line ${phase >= 4 ? "is-visible" : ""}`}
                key={pair.id}
                style={{
                  top: `${150 + index * 170}px`,
                  transitionDelay: `${index * 160}ms`,
                }}
              >
                <span />
                <i>{pair.title}</i>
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
            {dataset.globalSignals.map((signal, index) => (
              <SignalCard
                index={index}
                key={signal.id}
                paired={Boolean(signal.pairId && pairedIds.has(signal.pairId))}
                query={dataset.queryEn}
                side="global"
                signal={signal}
                visible={phase >= 2}
              />
            ))}
          </div>
        </div>
      </section>

      <PairDeck dataset={dataset} visible={phase >= 4} />

      <section className={`insight-section ${phase >= 5 ? "is-ready" : ""}`}>
        <div className="section-heading section-heading--insight">
          <div>
            <span className="section-kicker">CROSS-MARKET SYNTHESIS</span>
            <h2>不是更多信息，是更少盲区。</h2>
          </div>
          <span className="confidence">
            <ShieldCheck size={14} />
            {dataset.summary}
          </span>
        </div>

        <div className="insight-layout">
          <div className="insight-tabs" role="tablist" aria-label="综合洞察">
            {dataset.insights.map((insight, index) => (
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

          <article className={`insight-focus accent-${activeInsight.accent}`}>
            <div className="insight-focus__top">
              <span>{activeInsight.label}</span>
              <Sparkles size={18} />
            </div>
            <div>
              <span className="insight-focus__index">{activeInsight.index}</span>
              <h3>{activeInsight.title}</h3>
              <p>{activeInsight.body}</p>
            </div>
            <div className="insight-focus__sources">
              <span>Evidence</span>
              <div>
                {activeInsight.evidence.map((id) => {
                  const channel = CHANNELS.find((item) => item.id === id);
                  if (!channel) return null;

                  return (
                    <a
                      href={channel.searchUrl(
                        channel.hemisphere === "cn" ? dataset.query : dataset.queryEn,
                      )}
                      key={id}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <ChannelChip id={id} size={20} />
                      {channel.name}
                      <ArrowUpRight size={12} />
                    </a>
                  );
                })}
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
