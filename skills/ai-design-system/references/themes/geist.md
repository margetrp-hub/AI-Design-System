# 主题契约：`geist` — 墨界 · 简约黑白 (`ink`)

- **Theme Preset**：`ink`（`design: "geist"`, `palette: "neutral-black"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/geist.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="geist"` · `palette="neutral-black"` · `material="solid"` · `decoration="grid"` · `font="geist"` · `headingFont="geist"` · `buttonFeel="flat"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 高对比纯黑白结构、绝对零模糊投影、精细 1px 轮廓线、80px 十字坐标网格与等宽数字徽标。
  - 仅以极克制的状态色表达真实成功/预警/错误，整体界面干净锋利、聚焦工程信息本身。
- **适用场景与推荐组件**：
  - AI/API 网关、CLI 控制台、部署流水线、开发者文档与工具台。
  - `UiTerminal` · `UiPipelineStageBar` · `UiOpticalCommandBar` · `UiCodeBlock` · `UiCommand`
- **Do / Don't 红线**：
  - **Do**：对速率、延迟、Hash、金额全面使用 `.ui-tabular-nums` 与等宽字族。
  - **Don't**：严禁添加高饱和紫色装饰渐变（如 `#6366f1`/`#8b5cf6`）或柔软大面积模糊阴影。
