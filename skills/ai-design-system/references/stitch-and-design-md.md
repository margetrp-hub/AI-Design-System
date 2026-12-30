# DESIGN.md 规范、Stitch 抽离工作流与大厂前沿指南

本参考面向 Agent 与设计工程落地，汇总从 Google Labs、Google Gemini、Chrome 团队及开源动画实践吸收的可复用机制与工程边界。

## 1. Google Labs `DESIGN.md` 格式规范（持久化视觉语言）

仓根 [`DESIGN.md`](../../../DESIGN.md) 与消费项目根目录 `DESIGN.md` 采用双层结构（YAML 机器可读令牌 + Markdown 人类可读设计意图）：

1. **YAML Frontmatter / 代码块令牌**：定义 `version: "26.1230.1"`、`name`、`description`、`colors`、`typography`、`rounded`、`spacing`、`motion`、`components`（支持 `{colors.primary}` 与 `{typography.body-md}` 路径引用）。
2. **10 节推荐顺序**：`Overview` → `Colors` → `Typography` → `Layout` → `Elevation & Depth` → `Shapes` → `Motion & Micro-interaction` → `Voice & Content Strategy` → `Components` → `Do's and Don'ts`。
3. **Atmospheric Glass 双层栈（严守 GPU 模糊半径预算）**：
   - Base：低噪声多停点微光渐变（避免压过前景可读性）；
   - Level 2 标准玻璃面：`backdrop-filter: blur(12px)`–`blur(16px)` + 1px 半透高光描边；
   - Level 3 悬浮弹层/模态：使用 `material="frosted"` 或 `backdrop-filter: blur(16px)` + 更高遮蔽不透明度（避免 `>=30px` 大半径模糊引发掉帧）；
   - `-webkit-backdrop-filter` 始终写在标准 `backdrop-filter` 之前，确保构建压缩工具保留标准声明。

## 2. `stitch-skills` 反向抽离与提示词扩写（`/extract-design-md` & `/enhance-prompt`）

- **5 维反向抽离法（从现有源码或目标 URL 生成 `DESIGN.md`）**：
  1. **视觉基调与氛围**：记录画布明暗、留白密度、色温倾向与 1–2 句整体调性；
  2. **功能角色色彩表**：按 Foundation / Accent / Text Hierarchy / Semantic States 四大功能归组并去重近色；
  3. **排版字阶**：记录 `fontFamily`、`fontSize`、`fontWeight`、`lineHeight`、`letterSpacing` 及对应使用位置；
  4. **间距与圆角标尺**：抽离基础栅格步长（如 `4px`/`8px`）与同心内圆角；
  5. **交互形态约束**：抽取按钮/卡片/输入控件状态规则。
- **4 步提示词扩写法（将口语需求扩成可执行设计简报）**：
  1. **补齐缺失要素**：识别 Platform、Page Type、Structure、Visual Style、Color Roles、Component Keywords；
  2. **强注入 `DESIGN.md`**：先读项目 `DESIGN.md` 写入 `DESIGN SYSTEM (REQUIRED)`；
  3. **替换口语为真实组件词**：如“顶部菜单 → 含品牌标识与主导航的 `UiPageHeader`”；
  4. **编号页面段落**：清晰拆分 1–5 号区域结构与唯一主要动作。

## 3. `gemini-frontend-design` 反“模板脸”铁律

- **开屏直入真实内容**：控制台、工作台、文档、列表类页面**禁止**在正文前堆 100vh 营销 Banner，首屏直接展示真实控件与数据；Hero 页禁止千篇一律的 50/50 左文右图 + 底部 4 列 KPI 条。
- **克制字号与字体数**：全站正文锁定 `<= 3` 个字号档位（密集数据台允许第 4 档小号标签）、最多 2 个字体族，数字列优先使用 `font-variant-numeric: tabular-nums` 而非硬塞第 3 个等宽字体；首屏禁止出现 `< 13px` 正文或微字。
- **拒绝装饰噪点**：正文分区直接以 `<h1>`/`<h2>` 开篇（移除无意义的 `ALL CAPS` eyebrow / kicker 装饰条与纯装饰徽章），拒绝“卡片套卡片”，筛选与模式切换优先使用分段控制/Tab/Switch 而非成排按钮墙。
- **显式过渡属性**：严禁 `transition: all` / Tailwind `transition-all`，必须明确声明 `transform`、`opacity`、`background-color`、`border-color`。

## 4. `modern-web-guidance` 原生转场与滚动驱动动画

- **同文档 View Transitions（`startSafeViewTransition`）**：
  - 使用 `@ai-design-system/effects` 导出的 `startSafeViewTransition(updateDom, { focusTarget })`；
  - 严格检测 `document.startViewTransition` 支持性与 `prefers-reduced-motion: reduce`；
  - **强制无障碍路由**：在 `transition.finished.finally()` 后将焦点移回新揭示的标题或主容器（`tabindex="-1"`），防止焦点遗失；CSS 内配合 `::view-transition-* { animation: none !important; }` 兜底。
- **原生 Scroll-Driven Animations（`.ui-scroll-reveal`）**：
  - 仅作渐进增强包裹在 `@media (prefers-reduced-motion: no-preference)` 与 `@supports ((animation-timeline: view()) and (animation-range: entry))` 内；
  - 仅动画 compositor 属性（`transform` / `opacity`），`animation-timeline` 与 `animation-range` 必须声明在 `animation` 简写之后；不支持浏览器直接停留在静态可见终态。

## 5. `a11y-debugging` 上线前自动化体检（Playwright 巡检）

每次UI或布局调整交付前跑完 `npx playwright test tests/a11y-audit.spec.ts` 核对：

1. **标题语义树不跳级**：存在主 `<h1>`，所有可见 `h1–h6` 不跳级（如 `h1 -> h3` 报错）。
2. **零孤立输入控件**：每个可见 `input`、`select`、`textarea` 均具备关联 `<label>` 或 `aria-label`/`aria-labelledby`。
3. **按钮具备非空可访问名称**：含图标按钮必须配 `aria-label` 或可读文本。
4. **对比度、焦点可见与宽屏密度**：桌面 `1440`/`1680` 与移动 `390` 均零横向溢出、零冗余大灰边，所有交互保持 `:focus-visible` 与键盘可达。
