# AI 接入

先确定消费方是 Vue 还是 React，再查询实际接口。[Skill](../skills/ai-design-system/SKILL.md) 可以整体复制到支持 skill 的工具，不依赖作者机器路径。

```sh
npm run ui -- doctor
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 日志
npm run ui -- show --framework react UiDataTable
npm run ui -- show --framework react UiTaskLog
npm run ui -- prompt --framework react UiDataTable
npm run ui -- prompt --framework vue UiTaskLog --raw
```

`registry/manifest.json` 从导出和类型声明生成，包含 `layer`（`core` / `ai` / `effects` / `studio`）、推荐 `importPath`、props、events、slots、v-model、例子、版本、依赖和实现边界。`registry/tasks.json` 按实际任务组合现有组件。用途关键词在 `usage.mjs` 维护，接口不手填。`prompt` 子命令会基于 manifest 的真实字段生成即拷即用的结构化 AI 迁移配方（加 `--raw` 输出纯 Markdown）。

退出码 0 为成功，2 为参数错误，3 为无实现/无匹配，4 为缺少索引或源码指纹过期。stale 时运行 `npm run build:registry` 再查询。`find` 按空格分词做 AND 匹配，中文用单个关键词更方便；可配合 `--layer` 过滤核心控件与扩展特效。

Vue 的 `UiAiComposer` 用 `v-model`，React 用 `value/onValueChange`；React `UiTaskLog` 根据 `onCancel` 是否存在显示取消操作。`1.1.0` 版本中，React 已累计导出 **70 个组件**、Vue 导出 **87 个组件**（合计 **157**），双端齐平提供完整 **9 组件 Agent UI 套件**（`UiAgentShell` / `UiAgentPlanBar` / `UiChatMessage` / `UiThinkingBlock` / `UiCodeBlock` / `UiSlashCommandMenu` / `UiMessageFeedback` / `UiApprovalCard` / `UiCitationList`），并与 Vue 核心交互原语（含 `UiCommand` / `UiAccordion` / `UiBreadcrumbs` / `UiTagsInput` / `UiFilePicker` / `UiAsyncState` 等）全面齐平且零新增第三方运行时依赖；React 仍不含 `UiLayout`、液态 SVG 折射运行时和栖间空间组件，查询结果以 `registry/manifest.json` 与 `npm run ui -- show` 为准。

examples/vue 和 examples/react 从包导入，无源码 alias。npm run check:packages 将 tgz 安装到独立消费环境，逐文件检查，再构建示例。

在线 demo 使用 examples/shared/demo-stream.ts 的浏览器模拟传输。真正的 SSE 可调用 stream 包的 readSse/openSse，保持 runId、事件游标和终态回执；业务状态不由动画推断。若对接遵循 AG-UI 协议（`ag-ui-protocol/ag-ui`）的 Agent 服务端，可直接选用 `@ai-design-system/stream` 导出的 `openAgUiStream` / `createAgUiSession` / `applyJsonPatch`。

新增资产路径：找到用途 → 查询已有能力 → 增加组件/变体及例子 → 类型/交互验证 → 重建 registry → 更新对应文档。无需建立参考收藏业务或尚未实现的框架包。
