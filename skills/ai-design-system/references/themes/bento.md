# 主题契约：`bento` — 便当 · 柔影卡片 (`bento`)

- **Theme Preset**：`bento`（`design: "bento"`, `palette: "bento"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/bento.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="bento"` · `palette="bento"` · `material="solid"` · `decoration="none"` · `font="geist"` · `headingFont="manrope"` · `buttonFeel="standard"` · `motion="soft"`
- **视觉气质与结构边界**：
  - 暖白画布（`#faf7f2` / 深色暖炭 `#141210`）、`22px` 大圆角便当盒卡片网格、柔和漫射投影与克制靛蓝强调色（`#4f46e5` / `#818cf8`）。
  - 强调主次信息块的面积层级与呼吸感留白，适合现代 SaaS 概览与模块化工作台。
- **适用场景与推荐组件**：
  - SaaS 总览仪表盘、模块化个人/团队主页、多卡片功能展陈与指标面板。
  - `UiBentoGrid` · `UiStatCard` · `UiChartCard` · `UiAppearancePicker` · `UiPageHeader`
- **Do / Don't 红线**：
  - **Do**：用不同格宽表达主次优先级，外层大圆角卡片与内嵌控件遵循同心圆角（`--ui-inner-radius`）。
  - **Don't**：不要把每段纯文本都强行塞进等宽小卡片或叠加过重黑框阴影。
