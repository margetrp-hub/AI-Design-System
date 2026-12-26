# 主题契约：`ios` — 液态 · 流体光学玻璃 (`liquid`)

- **Theme Preset**：`liquid`（`design: "ios"`, `palette: "ios"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";` + `@import "@ai-design-system/styles/micro.css";`（按需叠加 `domain.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/ios.css";`
  - 搭配悬浮光学部件时按需引入 `@import "@ai-design-system/styles/effects.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="ios"` · `palette="ios"` · `material="liquid"` · `glassVariant="clear"`（可选 `"clear" | "regular" | "tinted"` 对应清透 / 柔霜 / 高对比）· `transparency={52}`（`0–100` 连续调节）· `decoration="none"` · `font="system"` · `headingFont="system"` · `buttonFeel="standard"` · `motion="soft"`
- **视觉气质与结构边界**：
  - 通透分层半透明容器，胶囊形大圆角与连续曲率，搭配高光边缘与轻微速度拉伸反馈。
  - 晴空蓝（`ios`）点亮主操作与状态岛，高透明背景需保留真实色彩对比落差。
- **适用场景与推荐组件**：
  - 媒体播放器、空间导览栏、现代展示型交互门户、悬浮控制台。
  - `UiLiquidGlassDock` · `UiLiquidActionButton` · `UiDynamicIsland` · `UiSlideToConfirm` · `UiOrbitalMagnifier`
- **Do / Don't 红线**：
  - **Do**：把 `material="liquid"` 与交互按压收敛在悬浮工具栏、状态岛与导航胶囊上。
  - **Don't**：严禁在密排数据表格、长文阅读正文和低对比浅灰底板上叠加透明模糊；玻璃必须透出真实底图。
