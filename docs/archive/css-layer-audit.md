# CSS 层级审计（2026-12-24）

按 ops 大厂规范思路审计设计库层叠：分层、单源 token、!important 纪律、lint 门禁。

## 层级图

```
入口 style.css     unlayered 全量（兼容旧下游，优先级最高，慎用）
入口 layered.css   @layer reset, theme, base, components, languages, effects, utilities
  base             @ai-design-system/tokens/tokens.css（单源 token）
  components       core / ai / kinetic / desktop-shell / studio
  languages        14 风格语言包
  effects          质感效果层
src/*.css          组件源，无 @layer 块（分层只在入口声明）
```

## 审计结论

- **单源 token**：`packages/tokens` 为唯一 token 源，styles 只消费 `--ui-*` 变量；主题包整套切换，不单独选点缀/字体（PR #10）。
- **!important 31→29**：24 处 reduced-motion 合法保留（无障碍必须压过一切动画）；5 处 split-panel 覆盖 resizable 内联样式，文档化保留；2 处 outline 硬覆盖已删，靠层序胜出。
- **入口缺口修复**：layered.css 原缺 studio.css、层序不全（无 reset/theme/utilities），已补齐，与 Tailwind v4 层序对齐，下游 utilities 可正常覆盖组件。
- **圆角单源**：阶梯由主题 `--ui-radius` 派生并封顶（PR #12），防胶囊主题污染卡片。

## 门禁

`node scripts/check-css-layers.mjs`：层序声明、入口 import 全分层、src 无 @layer 块、!important 预算只降不升。新增 !important 必须先降预算或写明理由改预算。

## 下游影响路径

库发版（tag+changelog）→ 下游（ops/Sub2API/nisoo）引用 token 包并锁版本 → 升级一版全跟随；禁止复制粘贴 CSS 进下游。
