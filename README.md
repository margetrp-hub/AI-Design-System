# OHLao Craft UI

**把好的设计做成资产，让人和 AI 都能直接使用。**

跨项目可复用的 **Vue 3 与 React 18/19 设计系统与源码组件底座**：正式名称为 **`OHLao Craft UI`**（GitHub 仓库 `margetrp-hub/AI-Design-System`，npm 包作用域 `@ai-design-system/*`，当前基线 **`v1.24.0`**）。

> **名称与职责边界**：本仓库（`OHLao Craft UI` / `@ai-design-system/*`）提供跨框架 UI 源码组件、W3C DTCG 设计令牌、分层 CSS 视觉语言与原生 AI 工具链；云端在线站点 **`craft.ohlao.cfd`（联合创意工坊）** 则专注于桌面客户端与智能体的在线主题/皮肤包发布与订阅分发，二者定位清晰互补、代码解耦。

[在线体验](https://margetrp-hub.github.io/AI-Design-System/) · [English](README.en.md) · [设计 Skill](skills/ai-design-system/SKILL.md) · [MCP 接入](docs/mcp.md) · [接入指南](docs/integration.md) · [设计契约](DESIGN.md) · [更新日志](CHANGELOG.md)

![栖间：原创空间、家具与几何伙伴](docs/screenshots/studio.png)

## 已经可以用什么（`v1.24.0`）

| 资产维度 | 核心能力与真实规模 |
| --- | --- |
| **双端生产组件** | **479 个已验证导出（248 Vue + 231 React）**；React 保持仅 `@radix-ui/react-slot` 单一外部运行时依赖，双端在核心原语、`<UiTheme theme="..." />`、零标签单屏 `UiAppearancePicker`、`UiSurface` 光学折射参数、Agent UI 套件、10 大通用业务域与 WebGL2 光学/着色器微交互原语上全面齐平 |
| **默认精选层（零选择焦虑）** | 顶栏唯一全局外观入口 `UiAppearancePicker` 默认直出 **4 套精选主风格**（`paper` 素构·温润纸墨、`liquid` 液态·玻璃、`frost-gold` 霜降·黑金、`ink` 墨界·极简工程）+ **6 颗点缀色** + **3 套字体** + 4 档字号 + 舒适/紧凑双密度 + 浅色/深色/跟随系统三态切换 |
| **完整扩展层（深度定制）** | 全量 **12 套规范主题包（`THEME_PACKS`）** 与 **12 套底层视觉语言切片（`languages/<design>.css`）**、**22 套语义色板**、**9 套字体栈**、**7 种表面肌理**，自动同步输出符合 **W3C DTCG** 规范的 `@ai-design-system/tokens/dtcg.tokens.json` |
| **页面骨架与整页样板** | **14 种可消费页面布局骨架**（后台侧栏、顶栏、主从、三栏工作台、阅读、便当盒、设置、分屏、聚焦、会话、看板、指挥中心、展示页、创作画布）+ **12 套整页工坊样板**（含 8 套旗舰品牌吸收母版与 4 套扩展行业样板，解耦于 `apps/catalog/src/cases/`） |
| **原生 AI 工具链** | 零外部依赖原生 **MCP Server**（`npm run ui:mcp`，提供 9 Tools / 3 Resources / 2 Prompts，直连 Antigravity / Codex / Claude Code / Gemini CLI / Cursor / Grok Build）、可移植 `$ai-design-system` Skill，以及 `doctor`（9/9 包体积预算门禁）/ `audit`（反 AI Slop 审美门禁）/ `optimize`（`--fix` 确定性性能与主题优化）/ `brief` / `prompt` / `sync` CLI |

![视觉语言与页面组合器](docs/screenshots/composer.png)

## 主题与组件的人话分层指南

### 1. 主题两层选型与「主题包 ↔ 底层 `design` 切片」对照表

日常项目直接使用 **4 套默认精选主风格**即可获得顶级秩序感；需要垂直气质时再从完整 **12 套 `THEME_PACKS`**（及中性底板 `base`）中按需启用：

| 层级 | 主题包 ID（`<UiTheme theme="...">`） | 标准名称 | 底层 CSS 切片（`languages/<design>.css`） | 默认色板与核心气质 |
| --- | --- | --- | --- | --- |
| ★ 默认精选 | `paper` | 素构 · 温润纸墨 | `astryx`（`astryx.css`） | `vermilion` 朱砂红 · 宣纸微纹、衬线展示标题、印章按压 |
| ★ 默认精选 | `liquid` | 液态 · 玻璃 | `ios`（`ios.css`） | `ios` 晴空蓝 · 凸弧折射镜片、霜透磨砂、悬浮双岛胶囊 |
| ★ 默认精选 | `frost-gold` | 霜降 · 黑金 | `glass`（`glass.css`） | `black-gold` 鎏金 · 深色锁态曜石磨砂玻璃、24K 香槟金拉丝棱线 |
| ★ 默认精选 | `ink` | 墨界 · 极简工程 | `geist`（`geist.css`） | `neutral-black` 炭墨 · 纯白坐标网格、1px 锐角发丝框、零阴影工作台 |
| 扩展主题包 | `frost` | 霜降 · 冰川 | `glass`（`glass.css`） | `glacier` 冰川蓝 · 冷调霜透琉璃与长虹棱纹 |
| 扩展主题包 | `wasteland` | 废土 · 工业重工 | `carbon`（`carbon.css`） | `wasteland-industrial` · 深色直角蓝图与琥珀警示等宽台 |
| 扩展主题包 | `tonal` | 彩阶 · 质感层级 | `material`（`material.css`） | `google` 彩阶蓝 · 无硬框色调分层与胶囊激活指示器 |
| 扩展主题包 | `atelier` | 织光 · 柔光展陈 | `atelier`（`atelier.css`） | `iris` 暮紫 · 舒展字阶、漫射光晕与立体按压卡片 |
| 扩展主题包 | `pop` | 波普 · 粗野扁平 | `brutal`（`brutal.css`） | `pop` 波普黄 · 2px 纯黑实线框与零模糊硬偏移投影 |
| 扩展主题包 | `nexus` | 玄枢 · 商业中台 | `nexus`（`nexus.css`） | `nexus` 玄炭墨 · 冷石灰底板与高密经营对账驾驶舱 |
| 扩展主题包 | `bento` | 便当 · 柔影卡片 | `bento`（`bento.css`） | `bento` 暖白靛蓝 · 大圆角便当盒网格与柔和漫射投影 |
| 扩展主题包 | `obsidian` | 曜石 · 极光终端 | `obsidian`（`obsidian.css`） | `obsidian` 极光紫 · 纯黑 OLED 高对比终端与极光微描边 |
| 中性基线 | —（传 `design="base"`） | 静序 · 纯平工作台 | `base`（`base.css`） | `cobalt` / `default` · 零阴影纯平分区与 1px 细边界 |

> 历史预设键（如 `clarity`、`grid`、`liquid-glass`、`black-gold`、`vermilion-paper` 等）均通过 `@ai-design-system/tokens` 的 `LEGACY_THEME_PACK_ALIASES` 保持 100% 自动兼容。

### 2. 组件三级使用指南（避免被 479 个导出淹没）

1. **第一级：Core 主力基础件（日常 90% 必用）**：`UiTheme`、`UiAppearancePicker`、`UiButton`、`UiInput`、`UiTextarea`、`UiSelect`、`UiCheckbox`、`UiRadioGroup`、`UiSwitch`、`UiTabs`、`UiDialog`、`UiDrawer`、`UiPopover`、`UiPopconfirm`、`UiDropdownMenu`、`UiTooltip`、`UiDataTable`、`UiPanel`、`UiBadge`、`UiAlert`、`UiToastProvider`、`UiEmptyState`、`UiLayout`（Vue）等约 30 个高频核心原语，新建常规页面一律从这里起步。
2. **第二级：AI 与工作台套件（按业务形态选用）**：`UiAgentShell`、`UiChatMessage`、`UiThinkingBlock`、`UiApprovalCard`、`UiCitationList`、`UiAiComposer`、`UiSlashCommandMenu`、`UiTaskLog`、`UiLogStreamPanel`、`UiKanbanBoard`、`UiStatCard`、`UiFilterBar`、`UiPageHeader`、`UiCommand`。
3. **第三级：行业积木与光学/着色器实验室（窄域或品牌首屏按需点选）**：10 大垂直业务域积木与 15+ WebGL2 光学玻璃、有序抖动着色器及物理微交互原语（`UiLiquidGlassDock`、`UiDitherCanvas`、`UiProgressiveBlur`、`UiRotaryDial`、`UiPullCordSwitch`、原创「栖间」空间组件等）——严禁往普通管理后台乱塞重度特效或物理旋钮。

![素构：方案选择、数值输入与信息摘要](docs/screenshots/astryx.jpg)

## 在线工坊与 12 套整页样板

工坊侧栏采用清爽三层导航（**开始与定制** / **日常主力控件 Core** / **专项扩展与实验室**，同时 100% 兼容原有 20 个 `#hash` 直达锚点与 `Ctrl+K` 全局检索），顶栏右侧 `UiAppearancePicker` 为全局唯一换肤入口。[整页样板库](https://margetrp-hub.github.io/AI-Design-System/#cases) 收录 **12 套可交互整页样板**（`apple`、`stripe`、`vercel`、`linear`、`astryx`、`kinetic`、`claude`、`ibm` 8 套经典旗舰母版 + `brutal-drop`、`nexus-command`、`ios-spatial`、`material-flow` 4 套扩展样板），在真实 iframe 视口内支持预设尺寸、连续缩放与网格标尺，切换尺寸不丢草稿。[吸收记录](docs/design-absorption.md)

![完整页面案例与分组导航](docs/screenshots/cases.jpg)

[背景与场景特效](https://margetrp-hub.github.io/AI-Design-System/#assets) 独立提供居中管理员扫描隧道登录、企业首页五形态粒子场（流带/球体/螺旋/环阵/星系）与分屏入口，Vue 与 React 共享布局及 `ui-auth-console-*` 样式配方。「液态 · 玻璃（`ios`）」与「霜降 · 冰川/黑金（`glass`）」支持可调透明度与 `UiSurface` 凸弧折射参数（`lensDepth` / `lensBend` / `lensDispersion`）；各引擎降级行为见 [平台边界](docs/platforms.md)。

![深网：四面扫描隧道与居中管理员入口](docs/screenshots/admin-login.png)
![星序：企业首页五形态粒子背景](docs/screenshots/particle-home.png)

## 运行工坊

需要 Node.js 22.12+ 与 npm。

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

打开 `http://127.0.0.1:4318`。技术栈为 Vite、TypeScript、Vue 3、独立分层 CSS；Vue 使用 Reka UI 管理弹层与无障碍焦点，React 共用同一套 CSS、设计令牌与动效运行时，消费方无需安装 Tailwind（若宿主使用 Tailwind CSS v4，可直接导入 `layered.css`）。

## 在自己的项目中使用

运行 `npm run pack:ui`、`npm run pack:react` 或 `npm run pack:all`（产物统一输出至 `dist/packs/`；推送 `v*` Tag 时由 [release.yml](.github/workflows/release.yml) 自动校验打包发布），在消费方可通过 `npm run ui -- sync --target <dir> [--mode tgz|css|workspace] [--framework <vue|react|all>]` 一键同步生成的 `tokens`、`styles`、`effects`、`stream` 与框架包五个 **`1.24.0`** `.tgz`（或解包工作区包 / 纯静态 CSS + `appearance-presets.js`）。推荐按分层导入子路径与单语言切片，并用 `<UiTheme theme="paper">` 等规范预设键一行展开主题。详见 [接入指南](docs/integration.md)。

```vue
<script setup lang="ts">
import { UiTheme, UiButton } from '@ai-design-system/ui/core'
import '@ai-design-system/ui/tokens.css'
import '@ai-design-system/ui/core.css'
import '@ai-design-system/styles/languages/astryx.css'
</script>
<template>
  <UiTheme theme="paper">
    <UiButton variant="primary">开始创作</UiButton>
  </UiTheme>
</template>
```

React 使用 `@ai-design-system/react/core`、`@ai-design-system/react/ai` 与 `@ai-design-system/react/effects`（`v1.24.0` 导出 **231 个生产组件**，设计令牌同步提供 `@ai-design-system/tokens/dtcg.tokens.json`）。包可本地构建或从 [Releases](https://github.com/margetrp-hub/AI-Design-System/releases) 获取，当前不向公共 npm registry 发布；完整类型签名以 [registry/manifest.json](registry/manifest.json) 为准。

## 让 AI 直接使用

将 [skills/ai-design-system](skills/ai-design-system) 安装至全局或项目 skills 目录调用 `$ai-design-system`，并在 Antigravity、Codex、Claude Code、Gemini CLI、Cursor、Grok Build 中挂载内置零依赖 **`ohlao-craft-ui` MCP Server**（`npm run ui:mcp` / `node scripts/mcp-server.mjs`，配置详见 [MCP 接入指南](docs/mcp.md)）。AI 会优先锁定 4 套默认精选主风格与第一级 Core 主力组件，查询真实 API 与 `--ui-*` 令牌，并在交付前执行 `audit` 与 `optimize` 双门禁。

```sh
npm run ui:mcp
npm run ui -- doctor
npm run ui -- audit apps/catalog/src/cases --raw
npm run ui -- optimize apps/catalog/src/cases --raw
npm run ui -- brief --framework react --page landing --raw
npm run ui -- list --framework react --layer core
npm run ui -- find --framework vue 数据表
npm run ui -- show --framework react UiDataTable
```

> 用 OHLao Craft UI 做一个墨界（`theme="ink"` / `design="geist"`）风格的部署与日志总控页，使用侧栏工作台与 Mac 风格任务日志，明确加载、失败和重试状态。

[MCP 接入指南](docs/mcp.md) · [AI 接入](docs/ai.md) · [任务组合](registry/tasks.json) · [规划与吸收方式](docs/architecture.md)

![流式日志设计实例](docs/screenshots/terminal.png)

在线 AI / SSE 页面均为**浏览器模拟设计实例**，不连接真实模型或执行后端任务；生产接入 SSE 或 AG-UI 协议可直接调用 `@ai-design-system/stream`。

## 支持与维护

Vue 和 React 已完成桌面 Web、无边框桌面端（WebView2 / Electron）与移动端 H5 的构建、独立包安装及浏览器验收；Next.js SSR 需在消费宿主单独验证，Uni-app 与 React Native 目前仅提供数值化 token 映射。[平台边界](docs/platforms.md)

```sh
node scripts/bump-version.mjs --check
npm run check
npm run ui -- audit
npm run test:browser
npm run check:packages
```

[实现验证](docs/verification.md) · [贡献方式](CONTRIBUTING.md) · [来源与许可](docs/design-absorption.md)

自有实现使用 [MIT](LICENSE) 许可，第三方依赖与改编保留各自声明。栖间的机器人、家具与空间构图为原创，未包含 workstation-teacher 的角色、家具或源码；品牌启发的视觉语言不代表官方关联。
