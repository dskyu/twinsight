/** Shared domain types for the Twinsight dual-hemisphere research surface. */

export type Hemisphere = "cn" | "global";

export type Collector = "search" | "playwright";

export type ChannelId =
  | "weibo"
  | "bilibili"
  | "zhihu"
  | "xiaohongshu"
  | "wechat"
  | "kr36"
  | "juejin"
  | "reddit"
  | "youtube"
  | "hackernews"
  | "x"
  | "github"
  | "producthunt"
  | "medium";

export type Channel = {
  readonly id: ChannelId;
  readonly name: string;
  readonly hemisphere: Hemisphere;
  readonly collector: Collector;
  /** Brand accent used for the logo chip and scan ring. */
  readonly color: string;
  /** Human label for the acquisition technique, shown in the scan grid. */
  readonly technique: string;
  /**
   * Builds a real, clickable search URL on that platform. Demo signals link
   * here rather than to fabricated post URLs.
   */
  readonly searchUrl: (query: string) => string;
};

export type Signal = {
  readonly id: string;
  readonly channel: ChannelId;
  /** Relative capture time, e.g. "12 min". */
  readonly time: string;
  readonly title: string;
  readonly excerpt: string;
  readonly tone: string;
  /** Platform-internal heat, 0-100. Never compared across platforms. */
  readonly heat: number;
  /** Set when this signal belongs to a cross-hemisphere pair. */
  readonly pairId?: string;
};

export type Pair = {
  readonly id: string;
  readonly title: string;
  readonly fact: string;
  readonly cnAngle: string;
  readonly globalAngle: string;
  /** One-line "temperature difference" commentary. */
  readonly gap: string;
};

export type Insight = {
  readonly index: string;
  readonly label: string;
  readonly title: string;
  readonly body: string;
  readonly accent: "lime" | "cyan" | "violet" | "amber";
  readonly evidence: readonly ChannelId[];
};

export type Dataset = {
  readonly id: string;
  /** Query string that selects this dataset. */
  readonly query: string;
  readonly queryEn: string;
  readonly summary: string;
  readonly asOf: string;
  readonly cnSignals: readonly Signal[];
  readonly globalSignals: readonly Signal[];
  readonly pairs: readonly Pair[];
  readonly insights: readonly Insight[];
  /** Per-channel signal counts surfaced in the scan grid. */
  readonly yields: Readonly<Record<string, number>>;
};
