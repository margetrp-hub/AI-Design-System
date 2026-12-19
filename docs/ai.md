# AI 接入指南（`OHLao Craft UI` · `v1.24.0`）

先确定消费方是 Vue 还是 React，优先挂载零依赖原生 **`ohlao-craft-ui` MCP Server**（见 [mcp.md](mcp.md)）与可移植 [ai-design-system Skill](../skills/ai-design-system/SKILL.md)（不依赖任何作者本机路径），查询真实接口后再编码。

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 日志
npm run ui -- show --framework react UiDataTable
npm run ui -- show --framework react UiTaskLog
npm run ui -- prompt --framework react UiDataTable
npm run ui -- prompt --framework vue UiTaskLog --raw
```

## AI 选型三级优先级（严禁平铺乱选）

面对库内已验证的 **479 个生产导出（248 Vue + 231 React）** 与 **12 套主题包**，AI 生成或重构页面时必须遵循以下分层规矩：

1. **默认第一层（4 套精选主风格 + Core ~30 日常主力组件）**：
   - 未指定特殊行业气质时，从 **4 套精选主风格**中择一：`paper`（素构·温润纸墨，底层 `design="astryx"`）、`liquid`（液态·玻璃，底层 `design="ios"`）、`frost-gold`（霜降·黑金，底层 `design="glass"` 深色锁态）、`ink`（墨界·极简工程，底层 `design="geist"`），辅以 6 颗精选点缀色与 3 套基础字体；完整 12 套 `THEME_PACKS` ↔ `design` 切片映射见 [DESIGN.md](../DESIGN.md)。
   - 常规后台、表单、设置与列表页优先只选用 `core` 层高频主力件（`UiTheme`、`UiAppearancePicker`、`UiButton`、`UiInput`、`UiSelect`、`UiTabs`、`UiDialog`、`UiDrawer`、`UiDataTable`、`UiPanel`、`UiBadge`、`UiAlert`、`UiToastProvider` 等）。
2. **第二层（AI 与业务工作台套件）**：当页面确属对话助手、Agent 审批、SSE 任务日志或高密指标看板时，引入 `UiAgentShell`、`UiThinkingBlock`、`UiApprovalCard`、`UiTaskLog`、`UiStatCard`、`UiFilterBar`、`UiCommand` 等。
3. **第三层（行业积木与光学/着色器实验室）**：仅在用户明确要求对应窄域业务或高表现力品牌首屏时按需调用 `effects` / `studio` 层的 WebGL2 光学、有序抖动着色器与物理原语（严禁往常规管理后台乱塞 `UiRotaryDial` 旋钮、`UiPullCordSwitch` 拉绳或重度着色器背景）。

## 注册表、门禁退出码与双端差异

`registry/manifest.json` 从导出和类型声明自动生成，包含 `layer`（`core` / `ai` / `effects` / `studio`）、推荐 `importPath`、props、events、slots、v-model、示例路径、版本、依赖和实现边界；`registry/tasks.json` 按任务组合现有组件。`prompt` 子命令基于 manifest 真实字段生成即拷即用的结构化 AI 迁移配方（加 `--raw` 输出纯 Markdown）。

CLI 退出码：`0` 为成功，`1` 为 `audit` 发现反 AI Slop 违规或 `doctor` 超出核心构建产物体积预算（Bundle Size Budget），`2` 为参数错误，`3` 为无实现/无匹配，`4` 为缺少索引或源码指纹过期（stale 时先运行 `npm run build:registry`）。`audit` 自动拦截硬编码 `#6366f1`/`#8b5cf6`、行内 `#fff`/`#000`、`.ui-* !important`、空洞营销词、`font-weight: 900`、`transition: all`、`blur(>=30px)`、裸 `window.alert(` 与未节流 `scroll` 监听；`optimize` 支持 `--fix` 对确定性性能与排版问题安全重写。

当前 `1.24.0` 版本中，Vue 导出 **248 个组件**、React 导出 **231 个组件**（合计 **479 导出**）。Vue 的 `UiAiComposer` 用 `v-model`，React 用 `value/onValueChange`；React `UiTaskLog` 根据 `onCancel` 是否存在显示取消操作；React 不含 `UiLayout`、独立导出 `UiLens`（`UiSurface` 已内置 `material="liquid"` 折射）及「栖间」空间组件，具体签名一律以 `registry/manifest.json` 与 `design_show` / `npm run ui -- show` 为准。

`examples/vue` 和 `examples/react` 从打包产物导入，无源码 alias；`npm run check:packages` 将 `.tgz` 安装到隔离沙盒验证并构建示例。在线 demo 使用 `examples/shared/demo-stream.ts` 浏览器模拟传输；生产环境对接真实 SSE 或 AG-UI 协议（`ag-ui-protocol/ag-ui`）请调用 `@ai-design-system/stream` 导出的 `readSse` / `openSse` / `openAgUiStream` / `createAgUiSession` / `applyJsonPatch`。
