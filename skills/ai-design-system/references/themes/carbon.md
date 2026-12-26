# 主题契约：`carbon` — 格构 · 工业蓝图 (`grid`)

- **Theme Preset**：`grid`（`design: "carbon"`, `palette: "cobalt"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/carbon.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="carbon"` · `palette="cobalt"` · `material="solid"` · `decoration="none"` · `font="system"` · `headingFont="space-grotesk"` · `buttonFeel="flat"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 严格 `0px` 方正锐角、工业级深色顶栏与 `3px` 左侧导航激活指示条、底线型极简输入框。
  - 强调密集算力监控、节点延迟和工业硬件遥测的结构秩序。
- **适用场景与推荐组件**：
  - 集群算力调度、边缘物联网、基础设施监控面板、医疗/工业硬件控制台。
  - `UiArcGauge` · `UiGyroResonator` · `UiTelemetryTile` · `UiUptimeCard` · `UiDataTable`
- **Do / Don't 红线**：
  - **Do**：统一使用等宽数值与精确单位（`ms` / `Pa` / `%`），保持 0px 锐利直角。
  - **Don't**：不要混合大圆角（> 4px）悬浮气泡或软萌弹簧动画。
