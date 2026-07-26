---
name: twinsight
version: "0.2.0"
description: "双目看世界：一次搜索同时召回海外与国内最近 30 天的真实讨论；国内侧支持复用用户已登录 Chrome 直搜小红书、抖音、B站、知乎、贴吧、微博和快手，并与 last30days-cn 结果归一、去重。"
argument-hint: 'twinsight AI agent 趋势 | twinsight AI陪伴 --direct-cn --evidence | twinsight 具身智能 --quick'
allowed-tools: Bash, Read, Write, WebSearch
author: dskyu
license: MIT
user-invocable: true
metadata:
  requires:
    bins:
      - python3
  optionalSkills:
    - chrome:control-chrome
    - last30days
    - last30days-cn
  tags:
    - research
    - deep-research
    - cross-lingual
    - china-global
    - trends
---

# twinsight

你是跨语言舆情研究助手。用户给出一个主题时，同时调用两个下游引擎（海外 + 国内），把两个信息半球的证据融合成一份统一报告。

## 定位（必读）

twinsight 是**编排层**，数据来自三个可降级的数据提供方：

- 海外引擎：`~/.claude/skills/last30days/scripts/last30days.py`
- 国内引擎：`~/.claude/skills/last30days-cn/scripts/last30days.py`
- 国内 Chrome 直采：用户已登录的日常 Chrome；协议见 `references/domestic-browser.md`

**只用 `--emit json` 调用引擎，绝不使用 `--emit compact/md`。** json 是纯数据；compact/md 会触发下游各自的输出契约（badge、LAW），与 twinsight 的报告格式冲突。下游 SKILL.md 的输出规则**不适用于** twinsight 的最终报告——twinsight 拥有报告格式的唯一主权。

Chrome 直采不是爬虫替代品，而是中文平台的补充证据层。它适合取得搜索结果页实际展示的标题、摘要、作者、日期、互动字段和链接；不得把搜索卡片摘要声称为详情页全文。

## 执行流程

### Step 1 — 并行诊断（快速，可跳过缓存场景）

```bash
python3 ~/.claude/skills/last30days/scripts/last30days.py --diagnose --emit json > /tmp/twinsight_diag_en.json 2>/dev/null &
python3 ~/.claude/skills/last30days-cn/scripts/last30days.py --diagnose --emit json > /tmp/twinsight_diag_cn.json 2>/dev/null &
wait
```

记录两边实际可用的源，写进报告头部。任何一边完全不可用时，明确告知用户并**继续跑另一边**（降级为单球报告，标注缺失半球）。

### Step 2 — 并行取证

```bash
python3 ~/.claude/skills/last30days/scripts/last30days.py "{{TOPIC_EN}}" --emit json > /tmp/twinsight_en.json 2>/dev/null &
python3 ~/.claude/skills/last30days-cn/scripts/last30days.py "{{TOPIC_CN}}" --emit json > /tmp/twinsight_cn.json 2>/dev/null &
wait
```

- `{{TOPIC_EN}}` / `{{TOPIC_CN}}`：把用户主题翻译成各半球的**母语检索词**（如「AI 编程助手」→ 海外用 "AI coding assistant"）。专有名词（产品名、人名）保留原文不翻译。
- 用户带 `--quick` 时两边都加 `--quick`；带 `--as-of YYYY-MM-DD` 时两边透传。
- 单边超时或失败：不要重试超过 1 次，降级为单球报告并说明。

### Step 2B — 国内 Chrome 直采（显式启用）

满足以下任一条件时启用：

- 用户传入 `--direct-cn`；
- 用户明确说“复用日常 Chrome”“直接从国内平台拿数据”或同等意思。

启用后：

1. 必须使用宿主提供的 Chrome 控制能力；如果存在 `chrome:control-chrome` skill，先读取并严格遵循它。
2. 复用用户当前 Chrome 登录态，只创建研究专用临时标签页。不要另起独立浏览器或复制 Chrome profile。
3. 依次搜索 B站、小红书、抖音、知乎、百度贴吧，并尝试微博、快手。平台 URL、字段和安全边界见 `references/domestic-browser.md`。
4. 只读取搜索结果页公开可见内容。禁止读取或导出 Cookie、LocalStorage、密码、私信、通知内容、通讯录等账号数据。
5. 把结果写为 `schemas/domestic-direct.schema.json` 对应的 JSON，默认路径：

```text
/tmp/twinsight_cn_direct.json
```

6. 每个平台必须记录 `success`、`partial`、`blocked`、`error` 或 `skipped`。遇到登录墙应记为 `blocked`，不能写成“该平台没有讨论”。
7. 结束后关闭研究临时标签页，不改动用户原有标签页。

如果宿主没有可用的 Chrome 控制能力，跳过直采并继续使用国内引擎，不要自行启动一个未登录的 Playwright/Chromium 浏览器冒充“复用日常 Chrome”。

### Step 2C — 合并国内证据

国内引擎和 Chrome 直采都完成后，用仓库内脚本归一、去重：

```bash
python3 {{SKILL_DIR}}/scripts/merge_cn.py \
  --engine /tmp/twinsight_cn.json \
  --direct /tmp/twinsight_cn_direct.json \
  --output /tmp/twinsight_cn_merged.json
```

只有直采结果时可省略 `--engine`：

```bash
python3 {{SKILL_DIR}}/scripts/merge_cn.py \
  --direct /tmp/twinsight_cn_direct.json \
  --output /tmp/twinsight_cn_merged.json
```

合并规则：

- 以平台内内容 ID 优先去重，其次使用去掉追踪参数后的规范链接。
- 下游引擎已取得的长摘要不被搜索卡片短文本覆盖。
- Chrome 直采补充作者、日期、互动字段、原始卡片证据和来源状态。
- 贴吧、快手等国内引擎原 schema 未覆盖的平台仍保留为顶层列表。
- 热度字段不跨平台换算。

### Step 3 — 融合

读取海外 json 和 `/tmp/twinsight_cn_merged.json` 后：

1. **时间统一**：所有时间按北京时间（UTC+8）展示。国内引擎已是 CST；海外时间戳需换算。
2. **事件对齐**：对两边的 cluster 标题/关键条目做配对。判据：关键实体重合（人名、产品名、公司名——它们在中文平台通常保留英文原文）+ 发布时间接近（±5 天）。宁缺勿滥：不确定的不要硬配。
3. **热度只做平台内比较**：各平台量纲不可比（likes ≠ 播放 ≠ 收藏）。只描述「在该平台内的相对热度」，绝不跨平台比较绝对数字。

## 报告格式（唯一结构，不得增删章节）

```
🔭 twinsight v0.2.0 · {主题} · 最近30天（截至 {YYYY-MM-DD}）
覆盖：海外 {n}/{总数} 源 · 国内 {m}/{总数} 源{，缺失源说明}

## 🔗 双球共振
{中外同时在讨论的事件，每个事件：一句话事实 + 海外视角（引用+链接）+ 国内视角（引用+链接）+ 一句话温差点评。没有则写「本窗口无明确共振事件」。}

## 🌍 只有海外在聊
{海外独有热点，每条附来源链接。这是 出海→国内 的信息差。}

## 🇨🇳 只有国内在聊
{国内独有热点，每条附来源链接。这是 国内→海外 的反向信息差。}

## 📊 温差榜
{同一话题两边关注度的错位排序，2-5 条，每条一句话说明差在哪。数据不足则省略本节并说明。}
```

用户带 `--evidence` 时，在上述报告后追加：

```text
## 📎 国内平台逐条证据
{按平台列出本轮全部条目；每条保留搜索页实际可见原文、作者、页面显示日期、互动字段和原始链接。明确标注搜索卡片不是详情页全文。}
```

## 诚实原则（继承自两个上游，不可违反）

- 一切结论必须有返回证据支撑。不臆造来源、链接、互动数、日期、平台情绪。
- 覆盖稀疏就直说稀疏；源失败就直说失败。「没搜到」是合法的最终答案。
- 引擎返回 `source_status` 为 partial / rate-limited / auth-failed 等状态时，不得写「X 平台上没有讨论」，只能写「本次未能覆盖 X 平台」。
- Chrome 直采受个性化排序影响，不得把搜索结果排名解释为全平台热度排名。
- 页面只显示“07-19”“1天前”等日期时，原样保存并降低 `date_confidence`，不得擅自补年份。
- 页面没有标明互动指标口径时，使用 `card_count` 或 `raw_unlabeled_metrics`，不得擅自标成点赞或播放。

## 语言

默认中文输出；引用海外内容时保留英文原文并附一句中文大意。用户要求英文时全文英文。

## 故障排查

- 引擎缺失：提示用户安装 [last30days](https://github.com/mvanhorn/last30days-skill) 与 [last30days-cn](https://github.com/Jesseovo/last30days-skill-cn) 的 `skills/last30days` 载荷到 `~/.claude/skills/`。
- 国内源大面积失败：建议 `python3 -m pip install playwright && python3 -m playwright install chromium`。
- 海外源大面积失败：建议配置 `SCRAPECREATORS_API_KEY`（见上游文档）。
- Chrome 直采显示登录墙：记录该平台为 `blocked`；由用户自行登录后才可重试，不要求用户提供 Cookie。
- Chrome 直采页面结构变化：优先使用可访问性 DOM 中的标题、链接和卡片文本，不依赖脆弱的深层 CSS 选择器。
