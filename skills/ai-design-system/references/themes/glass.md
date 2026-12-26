# 主题契约：`glass` — 霜降 · 层次毛玻璃 (`frost` / `frost-gold`)

- **Theme Preset**：`frost`（浅色冰川蓝） / `frost-gold`（深色黑金琥珀）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";` + `@import "@ai-design-system/styles/micro.css";`（按需叠加 `domain.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/glass.css";`
- **默认 `<UiTheme>` 参数**：
  - 浅色 `frost`：`design="glass"` · `palette="glacier"` · `material="frosted"` · `transparency={76}` · `decoration="gradient"` · `font="manrope"` · `headingFont="space-grotesk"` · `buttonFeel="standard"` · `motion="soft"`
  - 深色 `frost-gold`：`mode="dark"` · `palette="black-gold"` · `decoration="brushed"` · `headingFont="fraunces"`
- **视觉气质与结构边界**：
  - 冷静透气的磨砂面板配合 `1px` 冰蓝或香槟金微亮内描边，兼顾透景层次与可读性。
  - 适合带有细腻渐变或星尘/流光背景的仪表盘、多屏控制台与沉浸式工作流首页。
- **适用场景与推荐组件**：
  - 产品展示与光感仪表盘、媒体/设计工作室顶栏、品牌着陆页。
  - `UiPageHeader` · `UiProgressiveBlur` · `UiBackdrop` · `UiDualCompare` · `UiSparkAreaChart`
- **Do / Don't 红线**：
  - **Do**：结合 `UiProgressiveBlur` 做顶/底视觉景深收敛，深色模式下用黑金点缀重点徽章。
  - **Don't**：`blur()` 数值保持克制（<= 16–18px），不要对长列表每一行都开启 `backdrop-filter`。
