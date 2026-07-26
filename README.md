# twinsight

> 双目看世界 —— 一次搜索，国内海外内容一网打尽。

twinsight 是一个内容聚合 skill：当你搜索一个主题时，同时扫描海外源（X / Product Hunt / GitHub / Reddit 等）和国内源（微信公众号 / 小红书 / 知乎 / B站 等），合并去重后输出一份统一的结果报告。

灵感来自 `last30days` + `last30days_cn` 的组合使用场景。

## 设计目标

- **一条命令，两个半球**：`/twinsight <主题>` 即可同时召回中英文内容
- **合并去重**：同一事件的中外报道自动归组，避免重复阅读
- **时间窗口**：默认最近 30 天，可配置
- **来源标注**：每条结果标明出处与语言，方便交叉验证

## 状态

🚧 早期开发中。

## Roadmap

- [ ] 定义 skill 目录结构（SKILL.md + scripts）
- [ ] 海外源适配：X、Product Hunt、GitHub Trending、Reddit
- [ ] 国内源适配：微信公众号、小红书、知乎、B站
- [ ] 结果合并与去重策略
- [ ] 输出模板（Markdown 报告 / 飞书文档）
