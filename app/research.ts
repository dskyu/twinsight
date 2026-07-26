import globalReportJson from "./evidence.json";
import domesticReportJson from "./domestic-evidence.json";

export type Market = "cn" | "global";
export type RunState = "idle" | "scanning" | "ready" | "empty" | "error";
export type SortMode = "relevance" | "time" | "heat";
export type Engagement = Record<string, number | string>;

export type ResearchItem = {
  id: string;
  market: Market;
  channel: string;
  title: string;
  body: string;
  snippet: string;
  author: string;
  container: string;
  publishedAt: string;
  dateConfidence: string;
  engagement: Engagement;
  url: string;
  whyRelevant: string;
  relevance: number | null;
  rankScore: number | null;
  transcript: string;
  transcriptHighlights: string[];
  comments: unknown[];
};

export type ResearchChannel = {
  id: string;
  market: Market;
  label: string;
  short: string;
  logo: string;
  color: string;
  technique: string;
  status: string;
  detail: string;
  items: ResearchItem[];
};

export type ResearchInsight = {
  number: string;
  label: string;
  title: string;
  body: string;
  market: Market | "both";
  evidence: string[];
};

export type MarketComparison = {
  number: string;
  title: string;
  common: string;
  cn: string;
  global: string;
  gap: string;
  evidence: string[];
};

export type ResearchDataset = {
  id: string;
  query: string;
  queryEn: string;
  rangeFrom: string;
  rangeTo: string;
  collectedAt: string;
  scopeNote: string;
  channels: ResearchChannel[];
  insights: ResearchInsight[];
  comparisons: MarketComparison[];
};

type GlobalRawItem = {
  id?: string;
  title?: string;
  body?: string;
  snippet?: string;
  author?: string;
  container?: string;
  publishedAt?: string;
  dateConfidence?: string;
  engagement?: Engagement;
  url?: string;
  whyRelevant?: string;
  relevance?: number | null;
  rankScore?: number | null;
  transcript?: string;
  transcriptHighlights?: string[];
  comments?: unknown[];
};

type GlobalRawSource = {
  id: string;
  status?: string;
  detail?: string;
  items?: GlobalRawItem[];
};

type DomesticRawItem = {
  item_id?: string;
  title?: string;
  url?: string;
  author?: string;
  snippet?: string;
  published_at?: string;
  date_confidence?: string;
  engagement?: Engagement;
  why_relevant?: string;
};

const CHANNEL_META: Record<
  string,
  {
    market: Market;
    label: string;
    short: string;
    slug: string;
    color: string;
    technique: string;
  }
> = {
  bilibili: {
    market: "cn",
    label: "哔哩哔哩",
    short: "B站",
    slug: "bilibili",
    color: "#00aeec",
    technique: "视频检索 · 播放与弹幕",
  },
  xiaohongshu: {
    market: "cn",
    label: "小红书",
    short: "小红书",
    slug: "xiaohongshu",
    color: "#ff2442",
    technique: "公开搜索 · 体验笔记",
  },
  douyin: {
    market: "cn",
    label: "抖音",
    short: "抖音",
    slug: "tiktok",
    color: "#111111",
    technique: "视频检索 · 卡片热度",
  },
  zhihu: {
    market: "cn",
    label: "知乎",
    short: "知乎",
    slug: "zhihu",
    color: "#0084ff",
    technique: "问答 · 专栏",
  },
  tieba: {
    market: "cn",
    label: "百度贴吧",
    short: "贴吧",
    slug: "baidu",
    color: "#2932e1",
    technique: "主题帖 · 回复",
  },
  weibo: {
    market: "cn",
    label: "微博",
    short: "微博",
    slug: "sinaweibo",
    color: "#e6162d",
    technique: "公开搜索 · 登录受限",
  },
  kuaishou: {
    market: "cn",
    label: "快手",
    short: "快手",
    slug: "kuaishou",
    color: "#ff4906",
    technique: "视频检索 · 登录受限",
  },
  reddit: {
    market: "global",
    label: "Reddit",
    short: "Reddit",
    slug: "reddit",
    color: "#ff4500",
    technique: "帖子 · 评论树",
  },
  x: {
    market: "global",
    label: "X / Twitter",
    short: "X",
    slug: "x",
    color: "#111111",
    technique: "动态流 · 回复",
  },
  youtube: {
    market: "global",
    label: "YouTube",
    short: "YouTube",
    slug: "youtube",
    color: "#ff0000",
    technique: "视频 · 字幕",
  },
  tiktok: {
    market: "global",
    label: "TikTok",
    short: "TikTok",
    slug: "tiktok",
    color: "#111111",
    technique: "短视频 · 互动",
  },
  instagram: {
    market: "global",
    label: "Instagram",
    short: "Instagram",
    slug: "instagram",
    color: "#e4405f",
    technique: "帖子 · Reels",
  },
  threads: {
    market: "global",
    label: "Threads",
    short: "Threads",
    slug: "threads",
    color: "#111111",
    technique: "动态 · 回复",
  },
  hackernews: {
    market: "global",
    label: "Hacker News",
    short: "HN",
    slug: "ycombinator",
    color: "#f0652f",
    technique: "技术讨论 · 评论",
  },
  github: {
    market: "global",
    label: "GitHub",
    short: "GitHub",
    slug: "github",
    color: "#181717",
    technique: "仓库 · Issue",
  },
  digg: {
    market: "global",
    label: "Digg",
    short: "Digg",
    slug: "digg",
    color: "#111111",
    technique: "聚合内容 · 热门",
  },
  pinterest: {
    market: "global",
    label: "Pinterest",
    short: "Pinterest",
    slug: "pinterest",
    color: "#bd081c",
    technique: "视觉内容 · 收藏",
  },
  arxiv: {
    market: "global",
    label: "arXiv",
    short: "arXiv",
    slug: "arxiv",
    color: "#b31b1b",
    technique: "论文 · 超时",
  },
  techmeme: {
    market: "global",
    label: "Techmeme",
    short: "Techmeme",
    slug: "rss",
    color: "#ef6c00",
    technique: "科技新闻聚合",
  },
  trustpilot: {
    market: "global",
    label: "Trustpilot",
    short: "Trustpilot",
    slug: "trustpilot",
    color: "#00b67a",
    technique: "产品评价",
  },
  linkedin: {
    market: "global",
    label: "LinkedIn",
    short: "LinkedIn",
    slug: "linkedin",
    color: "#0a66c2",
    technique: "职业内容 · 接口异常",
  },
  grounding: {
    market: "global",
    label: "开放网页",
    short: "Web",
    slug: "googlechrome",
    color: "#4285f4",
    technique: "网页检索 · 不可用",
  },
};

const globalRaw = globalReportJson as {
  topic: string;
  generatedAt: string;
  rangeFrom: string;
  rangeTo: string;
  sources: GlobalRawSource[];
};

const domesticRaw = domesticReportJson as {
  query: string;
  collected_at: string;
  method: string;
  scope_note: string;
  source_status: Record<
    string,
    { state: string; selected_items: number; detail: string }
  >;
  items_by_source: Record<string, DomesticRawItem[]>;
};

function logoUrl(slug: string, color: string) {
  return `https://cdn.simpleicons.org/${slug}/${color.replace("#", "")}`;
}

function globalItem(item: GlobalRawItem, channel: string): ResearchItem {
  return {
    id: item.id || `${channel}-${item.url || item.title}`,
    market: "global",
    channel,
    title: item.title || "未记录标题",
    body: item.body || item.snippet || "",
    snippet: item.snippet || item.body || "",
    author: item.author || "",
    container: item.container || "",
    publishedAt: item.publishedAt || "",
    dateConfidence: item.dateConfidence || "unknown",
    engagement: item.engagement || {},
    url: item.url || "",
    whyRelevant: item.whyRelevant || "",
    relevance: item.relevance ?? null,
    rankScore: item.rankScore ?? null,
    transcript: item.transcript || "",
    transcriptHighlights: item.transcriptHighlights || [],
    comments: item.comments || [],
  };
}

function domesticItem(item: DomesticRawItem, channel: string): ResearchItem {
  const contextual = item.snippet || item.why_relevant || item.title || "";
  return {
    id: item.item_id || `${channel}-${item.url || item.title}`,
    market: "cn",
    channel,
    title: item.title || "未记录标题",
    body: contextual,
    snippet: item.snippet || item.why_relevant || "",
    author: item.author || "",
    container: "",
    publishedAt: item.published_at || "",
    dateConfidence: item.date_confidence || "unknown",
    engagement: item.engagement || {},
    url: item.url || "",
    whyRelevant: item.why_relevant || "",
    relevance: null,
    rankScore: null,
    transcript: "",
    transcriptHighlights: [],
    comments: [],
  };
}

function buildChannels(): ResearchChannel[] {
  const cn = Object.entries(domesticRaw.source_status).map(([id, status]) => {
    const meta = CHANNEL_META[id];
    return {
      id,
      market: "cn" as const,
      label: meta.label,
      short: meta.short,
      logo: logoUrl(meta.slug, meta.color),
      color: meta.color,
      technique: meta.technique,
      status: status.state,
      detail: status.detail,
      items: (domesticRaw.items_by_source[id] || []).map((item) =>
        domesticItem(item, id),
      ),
    };
  });

  const global = globalRaw.sources.map((source) => {
    const meta = CHANNEL_META[source.id];
    return {
      id: source.id,
      market: "global" as const,
      label: meta.label,
      short: meta.short,
      logo: logoUrl(meta.slug, meta.color),
      color: meta.color,
      technique: meta.technique,
      status: source.status || "unknown",
      detail: source.detail || "",
      items: (source.items || []).map((item) => globalItem(item, source.id)),
    };
  });

  return [...cn, ...global];
}

export const FULL_DATASET: ResearchDataset = {
  id: "ai-companion-user-experience",
  query: "AI 陪伴产品 用户体验",
  queryEn: globalRaw.topic,
  rangeFrom: globalRaw.rangeFrom,
  rangeTo: globalRaw.rangeTo,
  collectedAt: domesticRaw.collected_at || globalRaw.generatedAt,
  scopeNote: `${domesticRaw.scope_note} 英文侧为最近 30 天运行缓存；国内平台结果包含平台返回的历史高相关内容。`,
  channels: buildChannels(),
  insights: [
    {
      number: "01",
      label: "共同信号",
      title: "记忆不是事实库，而是关系连续性",
      body: "用户检验的不是能否背出资料，而是几周后能否自然接住共同经历、情绪与未完话题。",
      market: "both",
      evidence: ["reddit", "x", "zhihu"],
    },
    {
      number: "02",
      label: "英文世界",
      title: "人格一致性决定沉浸",
      body: "模型升级、过滤策略和角色漂移，比单次回答是否聪明更容易造成关系断裂与用户流失。",
      market: "global",
      evidence: ["reddit", "tiktok", "hackernews"],
    },
    {
      number: "03",
      label: "中国语境",
      title: "产品叙事更强调拟人感与情绪价值",
      body: "国内内容更常从虚拟恋人、生活搭子和具体使用场景切入，先展示陪伴感，再解释技术。",
      market: "cn",
      evidence: ["xiaohongshu", "douyin", "bilibili"],
    },
    {
      number: "04",
      label: "产品底线",
      title: "安全已经成为体验本身",
      body: "年龄验证、危机干预、功能关停、情感依赖和现实关系边界，正在进入产品设计核心。",
      market: "both",
      evidence: ["zhihu", "reddit", "youtube"],
    },
  ],
  comparisons: [
    {
      number: "01",
      title: "陪伴价值如何被表达",
      common: "两侧都把 AI 陪伴从工具使用转向持续关系与情绪价值。",
      cn: "以生活搭子、虚拟恋人和产品体验视频为主，表达更具象、更场景化。",
      global: "更多讨论孤独、依恋、边界和长期关系质量，个人叙事更直接。",
      gap: "国内先展示“它陪你做什么”，海外更常追问“这段关系改变了什么”。",
      evidence: ["xiaohongshu", "douyin", "reddit", "tiktok"],
    },
    {
      number: "02",
      title: "沉浸感的真正门槛",
      common: "共同指向记忆、人格和语音等持续体验，而不是单轮回答能力。",
      cn: "内容侧重拟人角色、情绪表达和角色包装带来的第一印象。",
      global: "用户更频繁反馈记忆丢失、人格漂移及模型升级后的关系断裂。",
      gap: "国内偏获客入口，海外偏长期留存；二者拼在一起才是完整体验漏斗。",
      evidence: ["bilibili", "xiaohongshu", "reddit", "x"],
    },
    {
      number: "03",
      title: "安全与退出机制",
      common: "情感依赖、功能关停和现实关系边界都开始成为公开议题。",
      cn: "司法案例和功能关停更容易成为集中讨论的触发点。",
      global: "讨论分散在年龄验证、危机干预、平台政策及用户依恋反馈中。",
      gap: "国内更像事件驱动的公共议题，海外更像持续发生的产品体验问题。",
      evidence: ["zhihu", "tieba", "youtube", "hackernews"],
    },
  ],
};

const TOPIC_ALIASES = [
  "ai陪伴产品用户体验",
  "ai陪伴用户体验",
  "ai陪伴产品",
  "ai陪伴",
  "aicompanionappsuserexperience",
  "aicompanionapps",
  "aicompanion",
];

const QUERY_EXPANSIONS: Record<string, string[]> = {
  长期记忆: ["长期记忆", "记忆", "memory", "remember", "recall", "context"],
  人格一致性: [
    "人格一致性",
    "人格",
    "personality",
    "persona",
    "character",
    "consistent",
    "drift",
  ],
  情感依赖: [
    "情感依赖",
    "依赖",
    "emotional",
    "attachment",
    "dependence",
    "lonely",
    "relationship",
    "bond",
  ],
  虚拟恋人: [
    "虚拟恋人",
    "virtual girlfriend",
    "virtual boyfriend",
    "romance",
    "romantic",
    "lover",
  ],
  价格: ["价格", "price", "pricing", "subscription", "paywall", "cost"],
  安全: ["安全", "safety", "crisis", "minor", "age verification", "dependency"],
};

export function normalizedText(value: string) {
  return value.toLowerCase().replace(/[\s·—_./,:;，。！？!?()[\]{}'"“”‘’+-]/g, "");
}

export function queryTerms(query: string) {
  const trimmed = query.trim();
  const direct = QUERY_EXPANSIONS[trimmed];
  if (direct) return direct;
  return trimmed
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isTopicQuery(query: string) {
  return TOPIC_ALIASES.includes(normalizedText(query));
}

function matches(item: ResearchItem, terms: string[]) {
  const haystack = [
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

  return terms.some((term) => haystack.includes(term.toLowerCase()));
}

export function loadResearchDataset(query: string): ResearchDataset {
  if (isTopicQuery(query)) return FULL_DATASET;
  const terms = queryTerms(query);
  if (!terms.length) return FULL_DATASET;

  return {
    ...FULL_DATASET,
    channels: FULL_DATASET.channels.map((channel) => ({
      ...channel,
      items: channel.items.filter((item) => matches(item, terms)),
    })),
  };
}

export function engagementHeat(engagement: Engagement) {
  return Object.values(engagement).reduce((sum: number, value) => {
    if (typeof value === "number") return sum + value;
    const raw = String(value).trim().toLowerCase();
    const parsed = Number.parseFloat(raw.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(parsed)) return sum;
    if (raw.includes("万")) return sum + parsed * 10_000;
    if (raw.includes("k")) return sum + parsed * 1_000;
    if (raw.includes("m")) return sum + parsed * 1_000_000;
    return sum + parsed;
  }, 0);
}

export function sortItems(items: ResearchItem[], sort: SortMode) {
  return [...items].sort((a, b) => {
    if (sort === "heat") {
      return engagementHeat(b.engagement) - engagementHeat(a.engagement);
    }
    if (sort === "time") {
      return (b.publishedAt || "").localeCompare(a.publishedAt || "");
    }
    return (
      (b.rankScore ?? b.relevance ?? 0) - (a.rankScore ?? a.relevance ?? 0)
    );
  });
}

export function datasetStats(dataset: ResearchDataset) {
  const resultCount = dataset.channels.reduce(
    (sum, channel) => sum + channel.items.length,
    0,
  );
  const activeChannels = dataset.channels.filter(
    (channel) => channel.items.length > 0,
  ).length;
  const issueChannels = dataset.channels.filter(
    (channel) => channel.items.length === 0,
  ).length;
  return {
    resultCount,
    activeChannels,
    issueChannels,
    attemptedChannels: dataset.channels.length,
  };
}
