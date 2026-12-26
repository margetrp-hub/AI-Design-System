# 主题契约：`atelier` — 织光 · 柔光展陈 (`atelier`)

- **Theme Preset**：`atelier`（`design: "atelier"`, `palette: "iris"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/atelier.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="atelier"` · `palette="iris"` · `material="solid"` · `decoration="gradient"` · `font="manrope"` · `headingFont="fraunces"` · `buttonFeel="tactile"` · `motion="soft"`
- **视觉气质与结构边界**：
  - 大字衬线标题（`Fraunces`）配微斜暖光渐变底板、立体触感按压卡片（`tactile`）与饱满视觉呼吸留白。
  - 适合品牌首页、定价对比页、商业转化母版及高端设计专题页。
- **适用场景与推荐组件**：
  - 产品官网转化页、定价方案对比、订阅与营销着陆页。
  - `UiCtaBand` · `UiPricingTierCard` · `UiFeatureCompareTable` · `UiSlotCounter` · `UiTaglineReveal`
- **Do / Don't 红线**：
  - **Do**：拉大标题与正文的字号落差（`--ui-display-metric`），用 `UiCtaBand` 收口核心转化动作。
  - **Don't**：不把衬线大标题用于高密度 12px 日志或复杂表格单元。
