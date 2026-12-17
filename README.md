# OHLao Craft UI

**把好的设计做成资产，让人和 AI 都能直接使用。**

一个持续生长的个人设计工坊：可安装的 Vue / React 组件（`@ai-design-system/*`）、完整视觉语言、页面骨架、动效与 AI 设计技能。自由搭配外观，也保留每种设计自己的性格。

[在线体验](https://margetrp-hub.github.io/AI-Design-System/) · [English](README.en.md) · [设计 Skill](skills/ai-design-system/SKILL.md) · [MCP 接入](docs/mcp.md) · [接入指南](docs/integration.md) · [设计契约](DESIGN.md) · [更新日志](CHANGELOG.md)

![栖间：原创空间、家具与几何伙伴](docs/screenshots/studio.png)

## 已经可以用什么

| 资产 | 内容 |
| --- | --- |
| 基础组件 | **248 个 Vue、231 个 React 生产组件（共 479 导出）**；除表单/导航/弹层/图表外，全面覆盖 **10 大通用业务域**、全套顶栏微交互（`UiAppearancePicker` 默认零标签单屏精选 4 套结构主题含差异化微缩预览 / 6 颗点缀色 / 3 字体 / 4 字号 / 2 密度 / 三态明暗 / 4 语 i18n，完整保留 12 套 `THEME_PACKS` 与 `ALL_*` 兼容导出、`UiTabs` 双弹簧弹性下划线与边缘渐隐、`UiPageHeader` 吸顶/毛玻璃/滚动收缩/智能显隐/取色反色、`UiExpandableSearch`、`UiFocusCards`）以及 **15 个 WebGL2 光学玻璃、着色器抖动与精工微交互原语**（`UiLiquidGlassDock`、`UiDitherCanvas`、`UiProgressiveBlur`、`UiMorphPopover`、`UiSlotCounter`、`UiRotaryDial`、`UiTaglineReveal`、`UiPullCordSwitch`、`UiElasticSlider`、`UiWaveLoader` 等）；内置全站 **WebKit/Firefox 双向精细滚动条**、静止自动隐藏与桌面/移动端跨端原语 |
| 完整视觉语言 | **12 套去品牌化纯净中文视觉语言**（静序 `base`、液态 `ios`、彩阶 `material`、霜降 `glass`、墨界 `geist`、格构 `carbon`、织光 `atelier`、素构 `astryx`、波普 `brutal`、玄枢 `nexus`、便当 `bento`、曜石 `obsidian`，均配单语言按需 `languages/<name>.css` 与 12 套规范 `THEME_PACKS`，支持 `<UiTheme theme="..." />` 一键展开） |
| 自由组合与标准 Token | 配色、字体、布局、材质、透明度、字号、密度、装饰与动效分别可选；导出组合 JSON，并自动生成符合 **W3C DTCG** 规范的 `@ai-design-system/tokens/dtcg.tokens.json` |
| 页面骨架 | 14 种 Vue 布局：后台、主从、工作台、阅读、分屏、设置、会话、看板、创作空间等 |
| 完整案例 | **8 套零重复旗舰母版**（`apple`、`stripe`、`vercel`、`linear`、`astryx`、`kinetic`、`claude`、`ibm`，已从核心消费包解耦至 `apps/catalog`）；真实视口预览、宽度滑杆、旋转与辅助网格 |
| 交互资产 | 光束、星尘、流体（`fluid`）、棱纹玻璃（`fluted-glass`）、Bayer/半色调抖动（`UiDitherCanvas`）、渐进景深羽化（`UiProgressiveBlur`）、角色、轨道、流光边框、文字与滚轮跳字动效、折页札记、原创栖间场景 |
| 页面内 AI & Agent | 建议审阅、三态 `UiAgentShell`、多步计划条 `UiAgentPlanBar`、代码块 `UiCodeBlock`、斜杠命令 `UiSlashCommandMenu`、思考链、审批卡、引用、评价追问 `UiMessageFeedback`、Mac / Windows 任务日志 |
| AI 使用入口 | 零外部依赖原生 **MCP Server**（`npm run ui:mcp`，9 Tools / 3 Resources / 2 Prompts，直连 Grok Build / Claude Code / Codex / Gemini CLI / Antigravity / Cursor）、源码生成的接口清单、`doctor`（核心包体积预算门禁）/ `audit`（反 AI Slop 审美门禁）/ `optimize`（消费侧性能与主题主动优化引擎，支持 `--fix` 安全重写）/ `brief` / `prompt` / `install` / `sync` CLI、任务组合、可移植 Skill |

![视觉语言与页面组合器](docs/screenshots/composer.png)

「素构 · 温润纸墨（`astryx`）」以暖宣纸底面、微纤维纸纹、衬线展示大标题与印章式按压交互为主轴（不依赖任何外部品牌主题包）。在[按钮与表单](https://margetrp-hub.github.io/AI-Design-System/#forms)可直接试用、切换 12 套视觉语言和复制代码。控件支持空值、边界、键盘与本地化格式，配色仍独立可选。

![素构：方案选择、数值输入与信息摘要](docs/screenshots/astryx.jpg)

[案例库](https://margetrp-hub.github.io/AI-Design-System/#cases) 将产品画廊、部署工作台、资源表、媒体、文档、创作画布和 AI 等场景做成可操作页面。预览在 iframe 中真正改变 CSS 视口，切换尺寸保留输入与选择。品牌分析来自 awesome-design-md，案例均为独立演绎。

可以按场景、交互或组件搜索，每个案例有独立链接；返回时保留筛选和浏览位置。详情中切换交互预览与接入说明、复制 Vue 代码或 AI 设计指令，预览草稿不丢失。导航以资产总览和页面案例为入口，分为通用组件、AI 组件、视觉设计、动效与场景；安装固定在桌面导航底部，手机共用相同分类。[安装页](https://margetrp-hub.github.io/AI-Design-System/#install) 分别提供 Vue / React 接入方式和实际支持范围。

![完整页面案例与分组导航](docs/screenshots/cases.jpg)

教程视频用于吸收技巧：设置对齐与留白进入表单组件，渐进式披露、导航、长译文适配和克制文案进入设计 Skill，文字解码、磁吸和倾斜进入动效组件。按钮演示可切换中英德文与窄容器，检查内容变长后的布局。不会按视频条数生成案例。[吸收记录](docs/design-absorption.md)

[背景与场景特效](https://margetrp-hub.github.io/AI-Design-System/#assets) 提供独立的管理员登录、企业首页粒子和左右分屏登录。深网保留四面扫描隧道与中央暗卡；星序保留旧 OHLAOO.COM 首页的流带、球体、螺旋、环阵、星系及连续变形。背景和居中布局供 Vue / React 共用，管理员表单配方样式随包分发。

![深网：四面扫描隧道与居中管理员入口](docs/screenshots/admin-login.png)
![星序：企业首页五形态粒子背景](docs/screenshots/particle-home.png)

视觉语言同时统筹全站应用外壳与 Button/Switch/Slider/Input/Tabs/Checkbox/Table/Dialog 的控件解剖结构、文字层级、材质和交互。配色是独立选择，不把换一个主色当作新风格。「液态 · 玻璃（`ios`）」与「霜降 · 冰川（`glass`）」提供可调透明度、清透/柔透材质与 Web 边缘折射（`UiSurface` / `UiLens` 支持 `lensDepth` / `lensBend` / `lensDispersion` 双端参数）；具体浏览器能力见 [平台边界](docs/platforms.md)。

## 运行工坊

需要 Node.js 22.12+ 与 npm。

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

打开 `http://127.0.0.1:4318`。技术栈为 Vite、TypeScript、Vue、独立 CSS；Vue 使用 Reka UI 管理弹层/焦点行为，React 共用同一套 CSS、tokens 和动效运行时。消费方不必安装 Tailwind。

## 在自己的项目中使用

运行 `npm run pack:ui`、`npm run pack:react` 或 `npm run pack:all`（产物统一输出至 `dist/packs/`；打 `v*` Tag 时由 GitHub Actions [release.yml](.github/workflows/release.yml) 自动校验打包发布），在消费方可通过 `npm run ui -- sync --target <dir> [--mode tgz|css|workspace] [--framework <vue|react>]` 一键同步生成的 tokens、styles、effects、stream 和框架包五个 `1.21.0` tgz（或解包工作区包 / 纯静态 CSS + `appearance-presets.js`）。推荐按 **L1 核心基础 / L2 光学动效 / L3 业务区块** 分层按需导入组件与 CSS（`core` / `ai` / `effects` / `studio` 及 `languages/<name>.css` 单语言按需样式），并用 `<UiTheme theme="liquid">` 等 12 套规范预设键（`liquid` / `frost` / `frost-gold` / `ink` / `wasteland` / `tonal` / `paper` / `atelier` / `pop` / `nexus` / `bento` / `obsidian`）一行展开完整主题；图表可配合 `@ai-design-system/tokens` 的 `getChartPalette()` 自动适配明暗模式，字体包按需由消费方自行安装。详见 [接入指南](docs/integration.md)。

```vue
<script setup lang="ts">
import { UiTheme, UiButton } from '@ai-design-system/ui/core'
import '@ai-design-system/ui/tokens.css'
import '@ai-design-system/ui/core.css'
import '@ai-design-system/styles/languages/ios.css'
</script>
<template>
  <UiTheme theme="liquid">
    <UiButton variant="primary">开始创作</UiButton>
  </UiTheme>
</template>
```

React 使用 `@ai-design-system/react/core`、`@ai-design-system/react/ai` 与 `@ai-design-system/react/effects`（`v1.21.0` 已导出 **231 个生产组件**，在保持仅 `@radix-ui/react-slot` 单一外部运行时依赖前提下，与 Vue 在核心原语、`<UiTheme theme="..." />` 真主题预设、`UiAppearancePicker`、`UiSurface` 光学折射参数（`lensDepth` / `lensBend` / `lensDispersion`）、Agent UI 套件、10 大通用业务域、WebGL2 光学/着色器微交互原语、顶栏微交互与桌面/移动端跨端能力全面齐平；设计令牌同时提供 W3C DTCG 标准文件 `@ai-design-system/tokens/dtcg.tokens.json`）。包可自行构建或从 [Releases](https://github.com/margetrp-hub/AI-Design-System/releases) 下载；目前未发布到 npm registry。类型和 API 以 [组件清单](registry/manifest.json) 为准，同名 Vue / React 组件仅保留各自必要框架差异。

## 让 AI 直接使用

将 [skills/ai-design-system](skills/ai-design-system) 目录复制到工具支持的 skills 目录调用 `$ai-design-system`，或在 Grok Build、Claude Code、Codex、Gemini CLI、Antigravity、Cursor 中直接挂载内置零依赖 **MCP Server**（`npm run ui:mcp` / `node scripts/mcp-server.mjs`，多端配置见 [MCP 接入指南](docs/mcp.md)）。它会先识别框架、任务与参考，查询真正存在的组件与实时 `--ui-*` 令牌，并在交付前主动运行 `audit` 与 `optimize` 收敛样式体积、主题语义和渲染性能。

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 旋钮
npm run ui -- show --framework react UiDataTable
```

> 用 OHLao Craft UI 做一个墨界（`geist`）风格的部署与日志总控页。保留钴蓝配色，使用侧导航和 Mac 风格日志；明确加载、失败和重试状态。

Skill 将视觉语言、配色、字体和页面骨架分别选择，并使用真实组件接口。[MCP 接入指南](docs/mcp.md) · [AI 接入](docs/ai.md) · [任务组合](registry/tasks.json) · [规划与吸收方式](docs/architecture.md)

![流式日志设计实例](docs/screenshots/terminal.png)

在线 AI / SSE 页面全部是**浏览器模拟设计实例**，不连接模型、不执行 Shell 或业务任务。真正接入 SSE 时可使用独立 stream 包；暂停阅读跟随、停止接收与取消业务任务各有不同含义。

## 支持与维护

Vue 和 React 有桌面 Web、无边框桌面端（WebView2 / Electron）与移动端 H5 的构建、包安装与浏览器验收。Next.js SSR 需在消费项目验证；Uni-app 和 React Native 目前提供 token 映射，不提供原生组件。[平台边界](docs/platforms.md)

```sh
node scripts/bump-version.mjs --check
npm run check
npm run ui -- audit
npm run test:browser
npm run check:packages
```

[实现验证](docs/verification.md) · [贡献方式](CONTRIBUTING.md) · [来源与许可](docs/design-absorption.md)

自有实现使用 [MIT](LICENSE)，第三方依赖与改编保留各自许可。栖间的机器人、家具与空间为原创；未包含 workstation-teacher 的角色、家具或源码。品牌启发的视觉语言不代表官方关联。
