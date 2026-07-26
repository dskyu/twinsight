import type { Channel, ChannelId, Hemisphere } from "./types";

const q = encodeURIComponent;

/**
 * Channel registry. Order here drives the render order of the scan grid,
 * so China channels stay grouped ahead of global ones.
 */
export const CHANNELS: readonly Channel[] = [
  {
    id: "weibo",
    name: "微博",
    hemisphere: "cn",
    collector: "search",
    color: "#e6162d",
    technique: "热搜榜 · 话题流",
    searchUrl: (query) => `https://s.weibo.com/weibo?q=${q(query)}`,
  },
  {
    id: "bilibili",
    name: "B站",
    hemisphere: "cn",
    collector: "search",
    color: "#00aeec",
    technique: "视频检索 · 弹幕",
    searchUrl: (query) => `https://search.bilibili.com/all?keyword=${q(query)}`,
  },
  {
    id: "zhihu",
    name: "知乎",
    hemisphere: "cn",
    collector: "search",
    color: "#0084ff",
    technique: "问答 · 专栏",
    searchUrl: (query) => `https://www.zhihu.com/search?type=content&q=${q(query)}`,
  },
  {
    id: "kr36",
    name: "36氪",
    hemisphere: "cn",
    collector: "search",
    color: "#1d6fe9",
    technique: "产业快讯",
    searchUrl: (query) => `https://www.36kr.com/search/articles/${q(query)}`,
  },
  {
    id: "juejin",
    name: "掘金",
    hemisphere: "cn",
    collector: "search",
    color: "#1e80ff",
    technique: "技术专栏",
    searchUrl: (query) => `https://juejin.cn/search?query=${q(query)}`,
  },
  {
    id: "xiaohongshu",
    name: "小红书",
    hemisphere: "cn",
    collector: "playwright",
    color: "#ff2442",
    technique: "DOM 互动 · 滚动采样",
    searchUrl: (query) =>
      `https://www.xiaohongshu.com/search_result?keyword=${q(query)}`,
  },
  {
    id: "wechat",
    name: "微信公众号",
    hemisphere: "cn",
    collector: "playwright",
    color: "#07c160",
    technique: "JS 渲染 · 跳转还原",
    searchUrl: (query) => `https://weixin.sogou.com/weixin?type=2&query=${q(query)}`,
  },
  {
    id: "reddit",
    name: "Reddit",
    hemisphere: "global",
    collector: "search",
    color: "#ff4500",
    technique: "Subreddit · 评论树",
    searchUrl: (query) => `https://www.reddit.com/search/?q=${q(query)}&sort=new`,
  },
  {
    id: "hackernews",
    name: "Hacker News",
    hemisphere: "global",
    collector: "search",
    color: "#ff6600",
    technique: "Front page · 讨论",
    searchUrl: (query) =>
      `https://hn.algolia.com/?dateRange=pastMonth&query=${q(query)}`,
  },
  {
    id: "youtube",
    name: "YouTube",
    hemisphere: "global",
    collector: "search",
    color: "#ff0033",
    technique: "视频 · 字幕检索",
    searchUrl: (query) => `https://www.youtube.com/results?search_query=${q(query)}`,
  },
  {
    id: "github",
    name: "GitHub",
    hemisphere: "global",
    collector: "search",
    color: "#c9d1d9",
    technique: "Trending · Release",
    searchUrl: (query) => `https://github.com/search?q=${q(query)}&s=updated&type=repositories`,
  },
  {
    id: "producthunt",
    name: "Product Hunt",
    hemisphere: "global",
    collector: "search",
    color: "#da552f",
    technique: "每日榜单",
    searchUrl: (query) => `https://www.producthunt.com/search?q=${q(query)}`,
  },
  {
    id: "medium",
    name: "Medium",
    hemisphere: "global",
    collector: "search",
    color: "#9aa4b2",
    technique: "长文 · Tag 流",
    searchUrl: (query) => `https://medium.com/search?q=${q(query)}`,
  },
  {
    id: "x",
    name: "X",
    hemisphere: "global",
    collector: "playwright",
    color: "#e7e9ee",
    technique: "Latest 流 · 滚动采样",
    searchUrl: (query) => `https://x.com/search?q=${q(query)}&f=live`,
  },
];

const CHANNEL_INDEX: ReadonlyMap<ChannelId, Channel> = new Map(
  CHANNELS.map((channel) => [channel.id, channel]),
);

export function getChannel(id: ChannelId): Channel {
  const channel = CHANNEL_INDEX.get(id);

  if (!channel) {
    throw new Error(`Unknown Twinsight channel: ${id}`);
  }

  return channel;
}

export function channelsBy(hemisphere: Hemisphere): readonly Channel[] {
  return CHANNELS.filter((channel) => channel.hemisphere === hemisphere);
}

export const PLAYWRIGHT_CHANNELS: readonly Channel[] = CHANNELS.filter(
  (channel) => channel.collector === "playwright",
);
