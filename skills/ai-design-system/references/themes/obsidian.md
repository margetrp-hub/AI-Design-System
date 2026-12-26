# 主题契约：`obsidian` — 曜石 · 极光终端 (`obsidian`)

- **Theme Preset**：`obsidian`（`design: "obsidian"`, `palette: "obsidian"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";` + `@import "@ai-design-system/styles/micro.css";`（按需叠加 `domain.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/obsidian.css";`
- **默认 `<UiTheme>` 参数**：
  - `mode="dark"` · `design="obsidian"` · `palette="obsidian"` · `material="frosted"` · `transparency="76"` · `decoration="gradient"` · `font="plex-mono"` · `headingFont="space-grotesk"` · `buttonFeel="flat"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 纯黑 OLED 终端底面（`#000000` / 银白日间开发台 `#f3f5f9`）、微光极光发丝描边（`#a78bfa` / `#6d28d9`）、锐利 `10px/16px` 控制台边角与等宽数据读数。
  - 面向长时间暗屏监控、AI 推理终端与高对比工程控制台。
- **适用场景与推荐组件**：
  - AI Agent 运行终端、实时日志流、运维告警台、开发者工作台。
  - `UiLogStreamPanel` · `UiAgentShell` · `UiTelemetryTile` · `UiHeartbeatMatrix` · `UiCommand`
- **Do / Don't 红线**：
  - **Do**：保留 `>= 4.5:1` 正文与次级文字对比度，将极光强调色克制在边框微光、聚焦态与主动作上。
  - **Don't**：禁止用高饱和霓虹大面积铺底或超过 `16px` 的重度 `backdrop-filter` 模糊拖垮帧率。
