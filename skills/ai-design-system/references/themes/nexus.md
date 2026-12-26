# 主题契约：`nexus` — 玄枢 · 商业中台 (`nexus`)

- **Theme Preset**：`nexus`（`design: "nexus"`, `palette: "nexus"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/nexus.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="nexus"` · `palette="nexus"` · `material="solid"` · `decoration="none"` · `font="geist"` · `headingFont="geist"` · `buttonFeel="standard"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 冷石灰浅底（`#f1f2f4`）、高凝玄炭主墨（`#282828`）、卡片顶部微亮内描边与紧凑 `13px` 工程排版。
  - 兼顾商业清结算严肃可信感与多屏 SaaS 运营高信息密度。
- **适用场景与推荐组件**：
  - 商业清结算、多区商户运维中台、SaaS 订单与对账系统、监控驾驶舱。
  - `UiSparkAreaChart` · `UiArcGauge` · `UiHeartbeatMatrix` · `UiPaymentSeal` · `UiUptimeCard (variant="stepped")`
- **Do / Don't 红线**：
  - **Do**：使用 `tabular-nums` 对齐金额/延时/百分比，将 `compact` 密度用于长表格与探针矩阵。
  - **Don't**：避免过度花哨的大面积背景渐变或娱乐化图标，保持冷静准确的财务工程秩序。
