# 国内平台 Chrome 直采协议

本协议用于 twinsight 的 `--direct-cn` 模式。目标是复用用户已登录的日常 Chrome，从国内平台搜索结果页取得可核验的公开证据，并输出统一 JSON。

## 安全边界

1. 只有用户显式传入 `--direct-cn`，或明确要求复用日常 Chrome / 直接搜索国内平台时才启用。
2. 使用宿主的 Chrome 控制能力和单独创建的临时研究标签页。
3. 不读取或导出 Cookie、LocalStorage、SessionStorage、密码、浏览历史、私信、通知、联系人或支付信息。
4. 不把用户其他标签页的标题、URL 或内容写入报告。
5. 低频、顺序访问搜索结果页；不绕过验证码、登录墙或平台限制。
6. 只保存公开搜索结果卡片。若没有打开详情页，必须把内容标注为 `search_card`，不能声称是全文。
7. 结束后关闭研究临时标签页，保留用户原有标签页。

## 查询 URL

对检索词做 UTF-8 URL 编码：

| 平台 | 搜索 URL |
|---|---|
| B站 | `https://search.bilibili.com/all?keyword={QUERY}` |
| 小红书 | `https://www.xiaohongshu.com/search_result?keyword={QUERY}&source=web_search_result_notes` |
| 抖音 | `https://www.douyin.com/search/{QUERY}` |
| 知乎 | `https://www.zhihu.com/search?type=content&q={QUERY}` |
| 百度贴吧 | `https://tieba.baidu.com/f/search/res?ie=utf-8&qw={QUERY}` |
| 微博 | `https://s.weibo.com/weibo?q={QUERY}` |
| 快手 | `https://www.kuaishou.com/search/video?searchKey={QUERY}` |

## 通用采集流程

每个平台依次执行：

1. 在研究标签页聚焦导航到搜索 URL。
2. 等待 DOM 稳定；必要时做一次小幅滚动触发首屏懒加载。
3. 优先读取可访问性 DOM 或平台暴露的语义链接，不使用依赖构建哈希的深层 CSS。
4. 仅保留与查询词语义相关、且具有稳定内容 ID 或内容链接的卡片。
5. 原样保存标题、摘要、作者、页面显示日期和互动字段。
6. 页面未标明互动口径时保存为 `card_count`；多个无标签数字保存为 `raw_unlabeled_metrics`。
7. 写入该平台的状态和说明。

状态语义：

- `success`：取得至少一条有效卡片。
- `partial`：取得部分卡片，但懒加载、页面错误或字段缺失明显。
- `blocked`：登录墙、验证码或权限阻止读取结果。
- `error`：页面或工具异常。
- `skipped`：宿主没有 Chrome 能力，或用户未授权直采。

## 平台字段

### B站

- 只保留 `https://www.bilibili.com/video/{BVID}/`。
- `item_id` 使用 BVID。
- 卡片通常能提供标题、UP 主、日期、播放、弹幕、时长。
- 排除“投稿”等导航链接和明显偏题卡片。

### 小红书

- 从 `/search_result/{NOTE_ID}` 或 `/explore/{NOTE_ID}` 取得笔记 ID。
- 不保存 `xsec_token`、`xsec_source` 等短期会话参数。
- 输出链接使用 `https://www.xiaohongshu.com/explore/{NOTE_ID}`。
- 搜索卡片通常只展示标题、作者、日期和一个未标口径数字；该数字使用 `card_count`。

### 抖音

- 只保留 `/video/{VIDEO_ID}`。
- 卡片可见文本通常包含作者、日期、时长、一个互动计数和完整标题/话题标签。
- 懒加载产生的空标题卡片必须剔除；若空卡片占比高，平台状态设为 `partial`。

### 知乎

- 保留问题回答、文章和其他内容的稳定链接。
- 保存标题、可见摘要、作者、日期、赞同和评论数。
- 排除只因单个通用词命中、但与主题明显无关的结果。

### 百度贴吧

- 只保留 `/p/{THREAD_ID}`。
- 保存吧名、作者、发布日期、标题、搜索摘要。
- 带 `showComment=1` 的链接文字可作为回复数；其他无图标标签的数字不要猜测含义。

### 微博

- 如果页面只显示扫码/手机号登录，状态设为 `blocked`。
- 不尝试读取 Cookie 或要求用户粘贴 Cookie。
- 用户自行登录后才能重试。

### 快手

- 如果主区只显示登录入口和“视频/用户”标签而没有结果卡片，状态设为 `blocked`。
- 不把导航、推荐或登录提示当作搜索结果。

## 输出

输出必须通过 `schemas/domestic-direct.schema.json` 校验。核心结构：

```json
{
  "query": "AI陪伴",
  "collected_at": "2026-07-26T12:00:00+08:00",
  "method": "daily-chrome-search",
  "source_status": {
    "bilibili": {
      "state": "success",
      "detail": "搜索结果页返回有效卡片"
    }
  },
  "items_by_source": {
    "bilibili": [
      {
        "item_id": "BV...",
        "title": "页面原始标题",
        "url": "https://www.bilibili.com/video/BV.../",
        "author": "作者",
        "published_at": "07-19",
        "date_confidence": "platform_display_no_year",
        "engagement": {
          "views": "9.7万",
          "danmaku": "239"
        },
        "metadata": {
          "evidence_level": "search_card",
          "duration": "10:45"
        }
      }
    ]
  }
}
```

## 可复现性说明

登录态搜索排序可能受账号、地区和历史行为影响。报告应把这一路证据描述为“登录态搜索结果样本”，不能描述为平台全量、随机样本或全站热榜。
