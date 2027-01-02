# AI 接入指南（`Craft UI` · `v27.102.1`）

先确定消费端框架（Vue / React），挂载零依赖 **`ohlao-craft-ui` MCP Server**（[mcp.md](mcp.md)）与可移植 [ai-design-system Skill](../skills/ai-design-system/SKILL.md)，查询真实接口与 10 大交互与信息架构标准后再编码：

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework vue 撤销
npm run ui -- find --framework react 键盘指令
npm run ui -- show --framework react UiButton --markdown
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
```

## AI 选型优先级与 10 大交互纪律

1. **第一层首选（4 套主风格 + Core 30 日常主力件）**：默认从 `paper`（素构纸墨 / `astryx`）、`liquid`（液态玻璃 / `ios`）、`frost-gold`（霜降黑金 / `glass` 深色锁态）、`ink`（墨界极简 / `geist`）择一，搭配 `core` 层主力件（`UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiCommand`, `UiDataTable`, `UiPanel`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton`）。
2. **第二层按需叠加（AI 与工作台套件）**：流式会话、审批卡、任务日志或指标看板选用 `UiAgentShell`, `UiThinkingBlock`, `UiApprovalCard`, `UiTaskLog`, `UiStatCard`, `UiFilterBar`, `UiBulkActionBar`, `UiShortcutKey`, `UiAsyncState`。
3. **第三层克制点选（行业积木与光学实验室）**：仅在明确要求窄域业务或品牌首屏时调用 WebGL2 光学、抖动着色器与物理原语（禁止往常规后台塞 `UiRotaryDial`、`UiPullCordSwitch` 或重度着色器）。
4. **10 大交互与信息架构铁律**：`ui brief` 自动注入 `interactionStandards`——严禁废话副标题；常规可逆增删改/重置采用 `0ms` 乐观更新 + 带 `撤销`（`⌘Z`）的 `useToast()`（禁 `window.confirm`）；全量打磨渐进式披露、空间连续性、`/` 与 `⌘K` 键盘指令化、四态边缘、上下文感知、意图驱动，以及**第 10 条铁律**（主指标眉标绑定、禁异构中点拼汤按 L1–L4 拆层、单义单语零回声、隐藏技术内脏、全 0 明细折叠与统一千分位数字格式）。

## 注册表、门禁退出码与双端差异

- **索引、`/llms.txt` 与单组件 Markdown 规格**：`npm run build:registry` 同步生成 `registry/manifest.json`、仓根 `llms.txt` 与工坊静态站 `/llms.txt`（`apps/catalog/public/llms.txt`）；`ui show --framework <vue|react> <Name> --markdown`（或 MCP `design_show({ markdown: true })` / `design://component/<framework>/<name>`）一键输出精确 Props、`--ui-*` 令牌与无障碍/减动效契约；`ui find` 支持意图词映射（`撤销`/`undo` → `UiToastProvider`，`键盘指令`/`快捷键` → `UiCommand` + `UiShortcutKey`，`渐进披露` → `UiDrawer` / `UiPopover` / `UiAccordion`，`空状态`/`容错` → `UiEmptyState` + `UiAsyncState`）。
- **退出码与双门禁**：`0` 成功，`1` `audit` 告警或 `doctor` 超体积预算，`2` 参数错误，`3` 无匹配，`4` 索引过期（运行 `npm run build:registry`）。`audit` / `optimize` 拦截硬编码紫蓝、行内 `#fff/#000`、`.ui-* !important`、`window.alert`、`window.confirm`（`raw-window-confirm`）、啰嗦副标题（`verbose-explanatory-copy`）、异构中点拼汤（`middot-metadata-soup`）、教学废话与裸露内部皮肤 ID（`bare-copy-filler`）、中文界面无义英文角标（`decorative-english-status-in-zh`）、`font-weight: 900`、`transition: all` 与 `blur(>=30px)`。
- **双端与模拟边界**：当前主线共 **602 导出**（`306 Vue + 296 React`）；React 已补齐 `UiLayout`、`UiResizable`、`UiSpotlight`、`UiTransition`、`UiMotionSurface`，仅保留独立 `UiLens`、部分文字动效与「栖间」空间组件为 Vue 专属，具体签名以 `design_show` 为准。在线 AI/SSE 演示均为浏览器模拟，真实服务请接入 `@ai-design-system/stream`。
