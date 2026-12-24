# 多框架与多端边界（`OHLao Craft UI` · `v1.27.0`）

目标来自跨端演进规划：React 与 Vue 共享同一套设计令牌与分层 CSS，同时明确 Web、桌面 WebView 壳、移动 H5、Next.js、Uni-app 与 React Native 的真实验证边界。

> 名称口径：**`OHLao Craft UI`**（GitHub `AI-Design-System` · npm `@ai-design-system/*`）是跨项目源码组件与设计令牌底座；客户端在线皮肤/装扮资产分发由独立的云端工坊 **`craft.ohlao.cfd`** 承担。

| 层级 | 唯一维护位置 | 当前状态（`v1.27.0`） |
| --- | --- | --- |
| 设计值与主题预设 | `packages/tokens`（`tokens.json`、`appearance-presets.js`） | **12 套主力视觉语言**、**12 套规范 `THEME_PACKS`**（默认精选 **4 套主风格** `paper`/`liquid`/`frost-gold`/`ink`）、**22 套调色板**（默认精选 **6 颗点缀色** `DEFAULT_PALETTES`）、**9 套字体栈**（默认精选 **3 套** `DEFAULT_FONTS`）、4 语种 i18n、深浅色与双密度；自动同步生成 CSS / JS 与符合 W3C DTCG 规范的 `dtcg.tokens.json` |
| Web Vue 控件 | `packages/ui` | `1.27.0`：Vue 3 / 原生控件 / Reka UI，**257** 个生产组件（不含 12 套工坊整页样板），按 `core / ai / effects / studio` 分层导出 |
| Web 共用 CSS | `packages/styles` | `1.27.0`：Vue/React 共用，模块化源文件 `src/` 构建生成 `core / languages / languages/<design>.css / effects / ai / studio`（含 `appearance-picker.css`、原生控件统一层 `native-controls.css`、桌面无边框拖拽、移动端安全区、分层微动效、双向静止自动隐藏滑条及 Tailwind v4 `layered.css`） |
| Web React 控件 | `packages/react` | `1.35.0`：**289** 个按域模块化组件（共 **594** 跨端导出，仅保留 `@radix-ui/react-slot` 单一外部运行时依赖），全面覆盖 Core 主力原语、精工输入六件套、高频十件套（含 `UiCarousel`）、编辑级数据可视化套件、AI/Agent 工作台、10 大通用产品域、WebGL2 光学与着色器原语及跨端微交互；Next.js SSR 尚未实跑 |
| 桌面端（Desktop） | WebView2 / Electron / Tauri | `1.27.0`：**已支持**，提供 `.ui-window-drag` / `.ui-window-no-drag`、顶栏 `windowDrag`、静止自动隐藏滑条、零闪屏主题切换（`withThemeTransition`）与无边框兼容，已在桌面 WebView2 宿主实际落地；窗口 IPC 仍归宿主 |
| 移动端（Mobile H5） | 响应式 Web / H5 壳 | `1.27.0`：**已支持**，提供 `.ui-viewport-dvh` (`100dvh`)、`.ui-safe-top/bottom/x` 安全区、`44px` 粗指针触控热区、`UiMobileSheet`、`UiBottomNav` 与无悬停单列主卡置顶 `UiFocusCards` |
| 共享传输与动效 | `packages/stream`、`packages/effects` | SSE / AG-UI 协议 framing、WebGL2 光学折射与合成器动效生命周期；不等于移动端原生 UI 组件 |
| Uni-app / RN 控件 | 各端真实组件适配 | 可通过 `getNativeTokens()` 读取数值化 token，原生 UI 组件尚未验证 |
| 页面与领域业务 | 各下游项目 owner | 不共享后端、权限、业务路由与状态机 |

## Vue、React 与 Next.js

Vue 项目基于 Reka UI 无障碍原语构建；React 项目采用自有类型化接口并输出 `"use client";` 客户端边界指令。两者共享同一套语义色、尺寸和状态命名。Next.js 消费时需将交互控件置于客户端边界内，传递可序列化 props，并在宿主工程实测 SSR 首屏、hydration 与主题初始化。[Next.js 官方边界](https://nextjs.org/docs/app/getting-started/server-and-client-components)（2026-11-13 核对）。本仓库自身未内置 Next.js 运行工程。

## Electron / 桌面 WebView 壳

渲染层按宿主技术栈选择 `@ai-design-system/ui` 或 `@ai-design-system/react`，配合 `UiPageHeader` 的 `windowDrag` / `.ui-window-drag`、`.ui-window-no-drag` 交互豁免、`enableAutoHideScrollbars()` 静止隐藏滑条与 `withThemeTransition()` 零闪屏切换；窗口管理、IPC、原生菜单、文件权限继续归宿主进程。文件选择组件使用浏览器 File API，不提供主进程文件读写能力。[Electron process model](https://www.electronjs.org/docs/latest/tutorial/process-model)（2026-12-03 核对）。

## Uni-app

先确认 H5、小程序、App 或 uni-app x，再选组件。共享颜色、数值尺寸、内容层级；组件使用目标端的 `view` / `text` / 事件与弹层机制，验证安全区、滚动和键盘。不要把浏览器 DOM、Reka Portal 或全部 CSS 假定可用。[官方组件说明](https://uniapp.dcloud.net.cn/component/)（2026-11-13 核对）。当前未在这些目标端编译。

## React Native

```js
import { getNativeTokens } from '@ai-design-system/tokens'
const t = getNativeTokens({ skin: 'workspace', mode: 'dark', scale: 1.1, reducedMotion: true })
// 交给真实的 View / Text / Pressable；保留系统字体放大。
const panel = { backgroundColor: t.colors.surface, borderRadius: t.radii.panel, padding: t.sizes.inset }
```

样式值映射返回颜色与数字，不返回浏览器选择器、CSS 变量、字体栈、阴影字符串或 DOM 行为。原生端使用自己的阴影、触摸、读屏、焦点、Safe Area、键盘避让；`allowFontScaling` 不应为追求布局而关闭。[React Native Style](https://reactnative.dev/docs/style)（2026-11-13 核对）。映射函数已在 Node 单测验证，**不等于** RN 真机运行验收。

## 新适配层的验收门槛

至少在真实目标端完成：按钮、文字输入、选择、状态、表格/列表、弹层或原生页面；正常与失败重试；文本放大、长中文、触摸/键盘、系统深色和减少动态。版本号与支持平台分别记录，未运行的平台明确标注未验证。
