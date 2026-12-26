# 主题契约：`astryx` — 素构 · 温润纸墨 (`paper`)

- **Theme Preset**：`astryx`（`design: "astryx"`, `palette: "vermilion"`）
- **单主题 CSS 按需引入**：
  - 分层按需：`@import "@ai-design-system/styles/primitives.css";`（按需叠加 `domain.css` / `micro.css`，或兼容汇总 `core.css`）+ `@import "@ai-design-system/styles/languages/astryx.css";`
- **默认 `<UiTheme>` 参数**：
  - `design="astryx"` · `palette="vermilion"` · `material="solid"` · `decoration="paper"` · `font="noto-sans"` · `headingFont="noto-serif"` · `buttonFeel="stamp"` · `motion="crisp"`
- **视觉气质与结构边界**：
  - 零重绘静态和纸肌理（`decoration="paper"`）、朱印暖红（`vermilion`）与已校准字距的中文字体衬线标题（`noto-serif`）。
  - 呈现低眩光、高阅读耐力的东方纸墨书卷感，适合长期阅读、审阅与创作空间。
- **适用场景与推荐组件**：
  - 长文档研究伙伴、AI 写作与推理审阅、结构化知识库、光学器材配置台。
  - `UiThinkingBlock` · `UiApprovalCard` · `UiCitationList` · `UiRotaryDial` · `UiMagneticVernier`
- **Do / Don't 红线**：
  - **Do**：限定阅读宽度（`65ch`），用柔和分隔线与 `.ui-breath-stack` 营造松弛留白。
  - **Don't**：严禁搭配高亮度霓虹赛博发光、重度透明模糊或高饱和紫蓝渐变。
