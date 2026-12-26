# 主题契约：`base` — 静序 · 纯平工作台 (`clarity`)

- **Theme Preset**：`clarity`（`design: "base"`, `palette: "cobalt"`）
- **单主题 CSS 按需引入**（二选一）：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/base.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="base"` · `palette="cobalt"` · `material="solid"` · `decoration="none"` · `font="geist"` · `headingFont="geist"` · `buttonFeel="flat"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 零投影纯平卡片表面，依靠浅灰背景与清晰 `1px solid` 细线分隔信息层级。
  - 中等克制圆角（`8px–10px`），强调数据表、筛选栏与多级工作区的高密度可读性。
  - 强调色仅停留在主 CTA 按钮、当前页签指示条及真实告警徽标。
- **适用场景与推荐组件**：
  - 管理后台、SaaS 设置中心、研发/运营工作台、密排数据视图。
  - `UiDataTable` · `UiFilterBar` · `UiSettingsSection` · `UiHeartbeatMatrix` · `UiSplitInspector`
- **Do / Don't 红线**：
  - **Do**：用简洁 1px 细线区分卡片，用 `.ui-surface-block` 分隔非交互信息块。
  - **Don't**：不要强加多层彩色投影、毛玻璃或花哨纹理；避免把每段文本都框进重边框盒子。
