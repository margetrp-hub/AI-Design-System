# 主题契约：`brutal` — 波普 · 粗野扁平 (`pop`)

- **Theme Preset**：`pop`（`design: "brutal"`, `palette: "pop"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/brutal.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="brutal"` · `palette="pop"` · `material="solid"` · `decoration="none"` · `font="space-grotesk"` · `headingFont="space-grotesk"` · `buttonFeel="stamp"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 鲜明的 `2px solid #111111` 硬朗粗黑框、零模糊硬偏移投影与明快高亮波普明黄（`#ffd400`）视觉焦点。
  - 交互按下时按钮实体向右下角产生 `stamp` 盖章按压位移，极具创意市集与潮玩活动张力。
- **适用场景与推荐组件**：
  - 创意工具、限量潮玩发售、活动报名落地页、强互动营销专题。
  - `UiSlideToConfirm` · `UiQrCode` · `UiBentoGrid` · `UiBookmarkToggle` · `UiButton`
- **Do / Don't 红线**：
  - **Do**：用高对比黑字配波普黄焦点、搭配紧凑干脆的 `crisp` 动效。
  - **Don't**：绝对不要叠加柔光模糊投影（`blur >= 8px`）或透明毛玻璃；不要把强黄铺满整个表格正文背景。
