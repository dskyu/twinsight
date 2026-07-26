# twinsight

> 双目看世界 —— 一次搜索，国内海外内容一网打尽。

twinsight 是一个内容聚合 skill：当你搜索一个主题时，同时扫描海外源（X / Product Hunt / GitHub / Reddit 等）和国内源（微信公众号 / 小红书 / 抖音 / 知乎 / B站 / 百度贴吧等），合并去重后输出一份统一的结果报告。

灵感来自 `last30days` + `last30days_cn` 的组合使用场景。

## 设计目标

- **一条命令，两个半球**：`/twinsight <主题>` 即可同时召回中英文内容
- **合并去重**：同一事件的中外报道自动归组，避免重复阅读
- **时间窗口**：默认最近 30 天，可配置
- **来源标注**：每条结果标明出处与语言，方便交叉验证
- **登录态直采**：显式启用时复用用户日常 Chrome，在国内平台搜索页取得真实卡片证据
- **诚实降级**：登录墙、懒加载或平台限制会记录为受限，不会伪装成“没有讨论”

## 使用

基础双球研究：

```text
/twinsight AI agent 趋势
```

启用国内平台 Chrome 直采，并附逐条证据：

```text
/twinsight AI陪伴 --direct-cn --evidence
```

`--direct-cn` 只在宿主具有可控 Chrome 能力时启用。它复用用户已登录的 Chrome，创建临时研究标签页，不读取 Cookie、LocalStorage、密码、私信或通知内容。没有该能力时自动回退到 `last30days-cn`。

国内侧的两路结果使用 `scripts/merge_cn.py` 合并：

```bash
python3 scripts/merge_cn.py \
  --engine /tmp/twinsight_cn.json \
  --direct /tmp/twinsight_cn_direct.json \
  --output /tmp/twinsight_cn_merged.json
```

## 状态

🚧 早期开发中。v0.2 已落地国内 Chrome 直采协议、统一 schema 和合并去重脚本。

## Roadmap

- [x] 定义 skill 目录结构（SKILL.md + scripts）
- [ ] 海外源适配：X、Product Hunt、GitHub Trending、Reddit
- [x] 国内登录态直采协议：小红书、抖音、知乎、B站、贴吧、微博、快手
- [x] 国内引擎结果与 Chrome 直采结果归一、去重
- [ ] 结果合并与去重策略
- [ ] 输出模板（Markdown 报告 / 飞书文档）
