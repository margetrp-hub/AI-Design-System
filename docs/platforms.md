# 多框架与多端边界

目标来自用户在2026-11-13的补充：后续会涉及 Next.js、Electron、Uni-app、React Native；React 与 Vue 都要能吸收已有设计。

| 层级 | 唯一维护位置 | 当前状态 |
| --- | --- | --- |
| 设计值 | `packages/tokens/tokens.json` | 12 套主力视觉语言、22 套调色板（18 套精选 `DEFAULT_PALETTES`）、12 套规范 `THEME_PACKS`、9 套字体栈/动效、深浅色和密度；自动生成 CSS / JS 与符合 W3C DTCG 规范的 `dtcg.tokens.json` |
| Web 基础控件 | `packages/ui` | `1.21.0`：Vue / 原生控件 / Reka，**248** 个生产组件（不含工坊案例），按 `core / ai / effects / studio` 分层导出 |
| Web 共用 CSS | `packages/styles` | `1.21.0`：Vue/React 共用，模块化源文件 `src/` 构建生成 `core / languages / languages/<tier1>.css / effects / ai / studio`（含原生控件与伪元素统一层 `native-controls.css`、桌面无边框拖拽、移动端安全区、GPU 扫光骨架、分层微动效及双向/静止自动隐藏滑条） |
| React 控件 | `packages/react` | `1.21.0`：**231** 个组件（仅保留 `@radix-ui/react-slot` 单一外部运行时依赖），全面覆盖 10 大通用产品域、WebGL2 光学与着色器原语、顶栏微交互与桌面/移动端跨端能力；Next.js SSR 尚未运行 |
| 桌面端（Desktop） | WebView2 / Electron / Tauri | `1.21.0`：**已支持**，提供 `.ui-window-drag` / `.ui-window-no-drag`、顶栏 `windowDrag`、静止自动隐藏滑条、零闪屏主题切换与无边框兼容，并在 `ohlao-ops` 桌面壳落地；窗口 IPC 仍归宿主 |
| 移动端（Mobile H5） | 响应式 Web / H5 壳 | `1.21.0`：**已支持**，提供 `.ui-viewport-dvh` (`100dvh`)、`.ui-safe-top/bottom/x` 安全区、`44px` 粗指针触控热区、`UiMobileSheet`、`UiBottomNav` 与无悬停单列主卡置顶 `UiFocusCards` |
| 共享传输与动效 | packages/stream、packages/effects | SSE framing / 可选任务客户端、Web动效生命周期；不等于原生组件 |
| Uni-app / RN 控件 | 各端真实组件适配 | 可读 token 值，原生 UI 尚未验证 |
| 页面与领域 | 各项目 owner | 不共享后端、权限、导航与业务状态机 |

## Vue、React 与 Next.js

Vue 项目参考 shadcn-vue/Reka；React 项目参考 shadcn/ui。共享同一套语义色、尺寸和状态命名，保持相近接口，不要求源码通用。Next.js 的交互控件需在明确客户端边界内，传递可序列化 props，验证 SSR 首屏、hydration 与主题初始化。[Next.js 官方边界](https://nextjs.org/docs/app/getting-started/server-and-client-components)（2026-11-13核对）。本库当前未运行 Next.js 工程。

## Electron / 桌面 WebView 壳

渲染层按实际选择使用 Vue 或 React 适配层，配合 `UiPageHeader` 的 `windowDrag` / `.ui-window-drag`、`.ui-window-no-drag` 交互豁免、`enableAutoHideScrollbars()` 静止隐藏滑条与 `withThemeTransition()` 零闪屏切换；窗口管理、IPC、原生菜单、文件权限继续归宿主。文件选择组件使用浏览器 File API，不提供主进程文件读写能力。[Electron process model](https://www.electronjs.org/docs/latest/tutorial/process-model)（2026-12-03核对）。本库已在 `ohlao-ops` WebView2 桌面端实际运行验证。

## Uni-app

先确认 H5、小程序、App 或 uni-app x，再选组件。共享颜色、数值尺寸、内容层级；组件使用目标端的 view/text/事件与弹层机制，验证安全区、滚动和键盘。不要把浏览器 DOM、Reka Portal 或全部 CSS 假定可用。[官方组件说明](https://uniapp.dcloud.net.cn/component/)（2026-11-13核对）。当前未在这些目标端编译。

## React Native

```js
import { getNativeTokens } from '@ai-design-system/tokens'
const t = getNativeTokens({skin:'workspace',mode:'dark',scale:1.1,reducedMotion:true})
// 交给真实的 View / Text / Pressable；保留系统字体放大。
const panel = {backgroundColor:t.colors.surface,borderRadius:t.radii.panel,padding:t.sizes.inset}
```

样式值映射返回颜色与数字，不返回浏览器选择器、CSS 变量、字体栈、阴影字符串或 DOM 行为。原生端使用自己的阴影、触摸、读屏、焦点、Safe Area、键盘避让；`allowFontScaling` 不应为追求布局而关闭。[React Native Style](https://reactnative.dev/docs/style)（2026-11-13核对）。映射函数已在 Node 验证，**不是**RN 运行验收。

## 新适配层的验收门槛

至少在真实目标端完成：按钮、文字输入、选择、状态、表格/列表、弹层或原生页面；正常与失败重试；文本放大、长中文、触摸/键盘、系统深色和减少动态。版本号与支持平台分别记录，未运行的平台明确写未验证。
