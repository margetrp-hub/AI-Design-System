# 设计库结构性缺失清单（对照 ops / nisoo / sub2api 真实需要）

> 2026-12-24 审计，基于 v1.31.0。原则：**设计库弄好，项目只消费**——改一个项目改一次是病根。

## 本次已补（v1.32.0）

| 层 | 标准件 |
| --- | --- |
| 应用外壳 | `UiAppShell`（侧栏岛+顶栏+内容+移动底导航+跳过链接）、`UiTopbar`（标题/搜索⌘K/右侧动作）、`UiUserMenu`（左下角头像收纳菜单）、`UiInstanceSwitcher`（实例切换含锁定态，ops 主站/副站/纯上游） |
| 导航 | `UiSidebarNav` 图标四态+折叠 tooltip（原只有 label/badge）、`UiIcon` 20 语义部件动画图标 |
| 微交互 | FLIP、拖拽排序、成功对勾、错误抖动、主题 morph、右键菜单、徽章 pop、骨架交叉淡入、滚动三件、按钮 success、开关/复选物理感 |
| 材质 | 液态玻璃 tokens（边缘高光/折射/内高光/连续圆角/柔影，浅深+clear，降级） |

## 已有且够用（项目应直接消费，勿手写）

- 桌面壳：UiDesktopShell（浮岛/折叠/拖拽分栏）、UiLayout、UiResizable、UiSplitInspector、UiWorkspaceTabs
- 导航：UiCommand（⌘K）、UiBottomNav、UiTabs、UiBreadcrumbs、UiSectionNav、UiDropdownMenu、UiTooltip
- 数据密集：UiDataTable/UiTable、UiFilterBar、UiPagination、UiBulkActionBar、UiStatCard、图表四件
- 状态：UiEmptyState、UiErrorPage、UiSkeleton、UiAsyncState、UiAlert、UiToastProvider（撤销/暂停/进度）
- 表单：UiInput/Select/Combobox/DateRangePicker/FilePicker/PinInput/TagsInput/KeyValueEditor
- 业务外壳：UiAccountMenu、UiTenantSwitcher、UiNotificationCenter、UiPermissionMatrix、UiDangerZoneCard
- 主题/i18n：UiTheme（12 语言/配色/明暗/密度/字体）、UiAppearancePicker、UiLocaleSwitcher、4 语种 messages

## 路线图 P1+P2 已补齐（v1.33.0）

### P1（已补）
1. ~~**字体加载标准**~~ ✅ `styles/fonts.css` 自托管子集（Manrope/思源 unicode-range/等宽，swap，零外链）：自托管子集字体包（Manrope/思源/等宽）+ `font-display` 规范，项目不再各引 Google Fonts。
2. ~~**共享元素页面过渡**~~ ✅ `UiSharedElement` + `startSharedTransition`：UiTransition shared-element 封装 + 路由规范（列表→详情飞过去）。
3. ~~**移动端手势件**~~ ✅ `UiPullToRefresh`/`UiSwipeAction`/`UiBottomSheet`：下拉刷新、列表滑动删除、底部抽屉拖拽半屏↔全屏。
4. ~~**数字 delta 方向感**~~ ✅ `UiDeltaBadge` 涨跌方向+上飘：UiNumberTicker/UiStatCard 涨跌滚动+增量徽章上飘。
5. ~~**搜索框统一变体**~~ ✅ `UiSearchField` 聚焦展开+清除+建议+⌘K：聚焦展开+清除钮+结果下拉+⌘K 徽标（现 ExpandableSearch 与 Topbar 分散）。

### P2（已补）
6. ~~Coach mark 首次引导~~ ✅ `UiCoachMark`；空状态动效已有 float 变体。
7. ~~触觉反馈规范~~ ✅ `haptic`/`useHaptics` + `--ui-haptic-*` tokens。
8. ~~表格列拖拽/列宽记忆~~ ✅ `useTableColumns`；看板拖拽编排仍观察（P3）。
9. ~~无障碍审计自动化进 CI~~ ✅ ci.yml a11y job + 键盘路径 spec。
10. ~~图标系统扩容~~ ✅ UiIcon 60 件双端，部件命名见 micro-interactions.md。

### P3 / 观察
11. 营销页视差/滚动叙事母版、confetti 克制版、标签页拖拽关闭动画。
12. React SSR（Next.js）实跑验证；Vue/React 声明一致性自动 diff。
