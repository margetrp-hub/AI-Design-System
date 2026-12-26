# 主题契约：`material` — 彩阶 · 柔和材质 (`tonal`)

- **Theme Preset**：`tonal`（`design: "material"`, `palette: "google"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/material.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="material"` · `palette="google"` · `material="solid"` · `decoration="none"` · `font="manrope"` · `headingFont="manrope"` · `buttonFeel="standard"` · `motion="standard"`
- **视觉气质与结构边界**：
  - 无生硬边框、依靠高/中/低色调表面阶梯区分区域，饱满大圆角胶囊激活态，52×32px 开关与加厚滑块轨道。
  - 彩阶蓝（`google`）提供直观明快但不刺眼的现代工作区反馈。
- **适用场景与推荐组件**：
  - 协作型文档/日历应用、跨端消费级 SaaS、交互式配置向导。
  - `UiTabs` · `UiSwitch` · `UiElasticSlider` · `UiAnimatedChecklist` · `UiWizardShell`
- **Do / Don't 红线**：
  - **Do**：用表层色阶变化代替重边框线，保持按钮与导航选中态的统一胶囊几何。
  - **Don't**：避免在同一界面内混入 0px 尖角框或粗黑硬投影。
