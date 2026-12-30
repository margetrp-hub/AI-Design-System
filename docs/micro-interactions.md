# 日常微交互层（Micro-interactions）

> 补齐高频日常微交互件：导航图标四态、FLIP 列表、拖拽排序、成功对勾、错误抖动、主题 morph、右键菜单、徽章 pop、骨架交叉淡入、滚动入场/回到顶部/进度条、共享元素与移动手势。全部走 motion tokens（`--ui-fast/normal/enter`），`prefers-reduced-motion` 与 `data-ui-motion="none"` 自动降级。样式事实源：`packages/styles/src/micro-interactions.css`（编译进 `micro.css` 与 `core.css`）；36 项状态机设计图鉴另见 [microinteractions-catalog.md](microinteractions-catalog.md)。

## 新增组件（Vue + React 双端对等，core 入口）

| 组件 | 用途 | 关键 API |
| --- | --- | --- |
| `UiSuccessCheck` | 成功对勾逐笔描出 + 圆环闭合 | `size` / `label` / `tone` |
| `UiFlipGroup` | 列表新增/删除/重排 FLIP 动画 | `items[{id,label}]` + 插槽/renderItem |
| `UiSortableList` | 拖拽排序（HTML5 drag + Alt+↑↓ 键盘） | `items` + `update:items`/`onReorder` |
| `UiThemeToggle` | 太阳↔月亮 morph，可选 View Transition | `v-model`/`mode` light\|dark |
| `UiContextMenu` | 右键菜单，指针定位、键盘导航 | `items[{id,label,danger,shortcut}]` + `select`/`onSelect` |
| `UiBackToTop` | 回到顶部浮钮 | `threshold` |
| `UiReveal` | 滚动入场 | `delay` / `once` |
| `UiScrollProgress` | 顶部阅读进度条 | 无参 |

## 现有件升级（向后兼容）

- **UiSidebarNav**：`SidebarNavItem` 新增 `icon` 与 `iconMotion`（`swing/rise/twinkle/bounce/wiggle/spin/draw` 逐图标悬停一次动画）；新增 `collapsed` 折叠态（图标居中 + 悬停 tooltip）；选中底衬+描边环、按下微缩，四态齐全。
- **UiButton**：新增 `success` 状态，loading→对勾描出，成功底色过渡。
- **UiBadge**：新增 `value` + `pop`，数值变化时弹性 pop（红点/未读数）。
- **UiInput**：`error` 出现/变化时抖动一次 + 错误文案滑入，不丢焦点。
- **UiSkeleton**：内容到达时骨架→内容交叉淡入（blur-up）。
- **UiTabs**：支持 `variant="line" | "segment" | "folder"`；`folder` 文件夹标签栏以左右夹板圆角扣出外凹连接，切换时文字固定、仅改左右夹板亚像素宽度，向右切右块 `240ms` 先让位、左块 `420ms` 后跟上（向左切互换）形成弹性伸缩感。
- **UiSwitch / UiCheckbox / UiRadio**：滑块弹簧过冲 + 按压拉伸；复选对勾描出；单选圆点 pop。
- **Toast**：堆叠成摞、悬停展开（`data-stacked`），撤销/暂停/进度沿用既有 API。
- **UiCommand**：高亮项滑动跟随。
- **空状态/在线点/头像组**：插图轻浮动、在线呼吸、头像组悬停展开。

## 完整度复核

日常微交互高频项（导航四态、FLIP、拖拽排序、成功对勾、错误抖动、主题 morph、右键菜单、徽章 pop、骨架交叉淡入、命令面板高亮、开关/复选物理感、滚动三件、空状态动效、共享元素、数字 delta、搜索统一件、首次引导、移动下拉刷新/滑动删除/底部抽屉与触觉规范）均已双端落地。

## 语义图标标准（UiIcon）

项目只消费，不逐项目手写：`<UiIcon name="gauge" />`。20 个图标部件级语义动画，悬停/聚焦时一次播放，克制有时序（`--ui-icon-dur: 560ms`、`--ui-icon-stagger: 70ms`、`--ui-icon-ease`）：

| 图标 | 语义动作 | 图标 | 语义动作 |
| --- | --- | --- | --- |
| home | 屋顶抬起+门翻面 | gauge | 指针扫过 |
| task | 对勾描出 | activity | 波形描出 |
| book | 翻页 | sparkles | 星点依次闪 |
| search | 镜片抬起 | settings/key | 齿轮/钥匙转动 |
| bell | 铃体摆动 | folder | 文件夹盖打开 |
| chart | 柱依次升起 | shield | 盾内对勾描出 |
| bot | 天线弹+眨眼 | layers | 图层分离 |
| receipt/message | 文本行描出 | server | 指示灯依次亮 |
| grid | 方块翻面 | calendar | 页角翻起 |

部件类名规范：`ui-icon-part-{flip,draw,page,sparkle,gauge,bar,eye,bell,flap,layer-*,light,lift,turn}`，自定义图标按此命名即得动画。导航四态：默认→悬停（底衬+语义动画）→选中（底衬+描边环）→按下（微缩），折叠态 tooltip。

## 液态玻璃标准（Liquid Glass）

`UiTheme material="liquid"` 或任意元素加 `.ui-liquid-glass`。Tokens：`--ui-lg-blur/saturate/brightness/contrast/tint/fill/edge-light/edge-mid/edge-shade/inner-glow/shadow/radius/filter`，浅深双模式，`data-ui-glass="clear"` 为薄透版。质感构成：边缘镜面高光（左上亮→右下暗的渐变描边）、内高光四边、折射透色（blur+saturate 1.9+brightness）、连续圆角（squircle）、三层柔影。`prefers-reduced-transparency` 与 forced-colors 自动降级实色。样式事实源 `packages/styles/src/liquid-glass.css`。

## v1.33.0 路线图补齐

- 共享元素：`UiSharedElement name="card-1"` + `startSharedTransition(() => navigate())`，不支持 View Transition / reduced-motion 时直接切换。
- 移动手势：`UiPullToRefresh`（下拉刷新）、`UiSwipeAction`（滑动删除，键盘 button 兜底）、`UiBottomSheet`（拖拽 snap 半屏↔全屏）。
- 数字方向感：`UiDeltaBadge :value :previous` 涨跌箭头 + 变化上飘，`invert` 用于「越低越好」。
- 搜索统一件：`UiSearchField` 聚焦展开、清除钮、建议下拉、⌘K 徽标与真快捷键。
- 首次引导：`UiCoachMark :steps` 高亮定位 + dots + 跳过。
- 触觉：`haptic('light'|'medium'|'heavy'|'success'|'error')` / `useHaptics()`，tokens `--ui-haptic-*`。
- 表格列：`useTableColumns(cols, { storageKey })` 拖拽排序 + 列宽拖拽/键盘 + localStorage 记忆。
- 字体：`import "@ai-design-system/styles/fonts.css"` 自托管子集，`font-family: Manrope, "Noto Sans SC", sans-serif` / 等宽 `"IBM Plex Mono"`，零 Google Fonts。
- 图标：`UiIcon` 60 件，部件命名规范 `ui-icon-part-{flip,draw,page,sparkle,gauge,bar,eye,bell,flap,layer-top,layer-bottom,light,lift,turn}`（-2/-3 为时序错峰），新图标复用部件类即得语义动画。
