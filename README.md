# OHLao Craft UI

**把好的设计做成资产，让人和 AI 都能直接使用。**

跨项目可复用的 **Vue 3 与 React 18/19 设计系统与源码组件底座**（仓库 `margetrp-hub/AI-Design-System` · 包作用域 `@ai-design-system/*` · 基线 **`v1.43.0`**）。

> **职责边界**：本仓提供跨框架源码组件、W3C DTCG 设计令牌、分层 CSS 与原生 AI 工具链；云端站点 **`craft.ohlao.cfd`（联合创意工坊）** 独立负责桌面与智能体在线皮肤包分发。

[在线体验](https://margetrp-hub.github.io/AI-Design-System/) · [llms.txt](llms.txt) · [English](README.en.md) · [设计契约](DESIGN.md) · [AI Skill](skills/ai-design-system/SKILL.md) · [MCP 接入](docs/mcp.md) · [接入指南](docs/integration.md) · [更新日志](CHANGELOG.md)

![栖间：原创空间、家具与几何伙伴](docs/screenshots/studio.png)

## 核心资产规模（`v1.43.0`）

| 维度 | 现行规模与工程特性 |
| --- | --- |
| **双端生产组件** | **595 个已验证导出**（`305 Vue + 290 React`）；React 仅保留 `@radix-ui/react-slot` 单一外部依赖 |
| **五层分层解耦（L0–L4）** | [ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md) 严格无环：CSS 互斥切片 `primitives.css` / `domain.css` / `micro.css`（`core.css` 等价兼容）+ 双端分层子路径 `./primitives` / `./domain` / `./charts` / `./kinetic` / `./ai` / `./effects`，由 `npm run check:layers` 守护 |
| **默认精选主题** | 单屏零标签 `UiAppearancePicker` 直出 **4 套主风格**（`paper` / `liquid` / `frost-gold` / `ink`）+ **6 颗点缀色** + **3 套字体** + 明暗/系统三态 |
| **完整定制矩阵** | **12 套 `THEME_PACKS`** ↔ **12 套 `languages/<design>.css` 切片**、**22 套色板**、**9 套字体**、**7 种肌理**，同步构建 W3C DTCG 令牌 |
| **页面骨架与样板** | **14 种 `UiLayout` 页面骨架** + **12 套整页工坊样板**（解耦于 `apps/catalog/src/cases/`，零打入消费包） |
| **原生 AI 工具链** | 零依赖 **`ohlao-craft-ui` MCP Server**、站点级 `/llms.txt` 索引、单组件纯净 Markdown 规格（`ui show --markdown` / `design://component/<name>`）、`$ai-design-system` Skill 与 `doctor / brief / find / audit / optimize / sync` CLI |

![视觉语言与页面组合器](docs/screenshots/composer.png)

## 九大交互与产品质感标准

| 标准 | 默认行为契约 |
| --- | --- |
| **1. 自解释** | 砍掉解释界面的啰嗦副标题与长说明文；靠视觉层级、占位示例、`<kbd>` 键位与 2–5 字精确动词自解释 |
| **2. 渐进式披露** | 首屏只留主交互舞台与主操作；源码、高级参数、原始载荷按需展开（`UiDrawer` / `UiPopover` / `UiAccordion`） |
| **3. 空间连续性** | 子频道与页签采用共享弹簧滑移胶囊，跨层与换肤仅驱动 GPU `transform/opacity` 或 `View Transition`，保留滚动与草稿 |
| **4. 键盘优先与指令化** | 全局 `/` 聚焦搜索、`⌘K / Ctrl+K` 命令中心直接执行意图动作、`Esc` 逐层退出，保护中文 IME `Enter` |
| **5. 乐观更新** | 常规切换、保存、重置、归档与筛选本地 `0ms` 即时生效，后台同步，失败自动回滚并保留输入 |
| **6. 撤销优于确认** | 可逆删除/重置/归档严禁弹 `window.confirm` 确认框，默认即时生效并弹出带悬停暂停倒计时的 `撤销` Toast（`⌘Z / Ctrl+Z`） |
| **7. 边缘状态同等打磨** | `0` 结果纠错与推荐、等高骨架屏（`0` 跳动）、保留草稿的原地单键重试，以及 `390px` / 超长译文零溢出 |
| **8. 上下文感知** | 全局记忆 `Vue | React` 框架视角、主题模式、筛选条件与阅读锚点，滚动吸顶凝聚快捷动作 |
| **9. 意图驱动** | 命令面板与 `ui find` 支持按任务意图（如 `撤销`、`键盘指令`、`渐进披露`、`空状态`）一步直达目标动作或组件 |

## 主题与组件选型速查

### 1. 两层主题对照表（`THEME_PACKS` ↔ `design`）

日常项目优先使用前 4 套精选主风格；垂直品牌气质按需启用扩展包（历史别名经 `LEGACY_THEME_PACK_ALIASES` 自动兼容）：

| 层级 | 主题包 ID | 名称 | 底层 CSS 切片 | 默认色板与核心质感 |
| --- | --- | --- | --- | --- |
| ★ 精选 | `paper` | 素构 · 温润纸墨 | `astryx.css` | `vermilion` · 宣纸微纹、衬线展示标题、朱印按压 |
| ★ 精选 | `liquid` | 液态 · 玻璃 | `ios.css` | `ios` · 凸弧折射镜片、霜透磨砂、悬浮胶囊 |
| ★ 精选 | `frost-gold` | 霜降 · 黑金 | `glass.css` | `black-gold` · 深色锁态曜石磨砂、24K 金拉丝棱线 |
| ★ 精选 | `ink` | 墨界 · 极简工程 | `geist.css` | `neutral-black` · 纯白坐标网格、1px 发丝框、零阴影 |
| 扩展 | `frost` | 霜降 · 冰川 | `glass.css` | `glacier` · 冷调冰川琉璃与长虹棱纹 |
| 扩展 | `wasteland` | 废土 · 工业重工 | `carbon.css` | `wasteland-industrial` · 深色直角蓝图与等宽监控台 |
| 扩展 | `tonal` | 彩阶 · 质感层级 | `material.css` | `google` · 无硬框色调分层与胶囊指示器 |
| 扩展 | `atelier` | 织光 · 柔光展陈 | `atelier.css` | `iris` · 舒展字阶、漫射光晕与立体卡片 |
| 扩展 | `pop` | 波普 · 粗野扁平 | `brutal.css` | `pop` · 2px 纯黑实框与零模糊硬偏移投影 |
| 扩展 | `nexus` | 玄枢 · 商业中台 | `nexus.css` | `nexus` · 冷石灰底板与高密经营驾驶舱 |
| 扩展 | `bento` | 便当 · 柔影卡片 | `bento.css` | `bento` · 暖白大圆角便当盒网格与柔影 |
| 扩展 | `obsidian` | 曜石 · 极光终端 | `obsidian.css` | `obsidian` · 纯黑 OLED 终端与紫青极光微描边 |
| 基线 | `design="base"` | 静序 · 纯平工作台 | `base.css` | `cobalt` / `default` · 零阴影纯平分区与 1px 细框 |

### 2. 组件三级优先级

| 优先级 | 适用范围 | 代表组件 |
| --- | --- | --- |
| **第一级：Core 主力件** | 日常 90% 后台、表单、设置与弹层首选 | `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiSwitch`, `UiTabs`, `UiDialog`, `UiDrawer`, `UiCommand`, `UiDataTable`, `UiPanel`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton` |
| **第二级：AI 与工作台** | 智能体对话、任务流日志与高密运营台 | `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiAiComposer`, `UiTaskLog`, `UiFilterBar`, `UiStatCard`, `UiBulkActionBar`, `UiShortcutKey`, `UiAsyncState` |
| **第三级：行业与光学实验室** | 窄域业务或高表现力品牌页按需点选（**禁塞普通后台**） | 10 大垂直业务域 + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiRotaryDial`, `UiPullCordSwitch` 及原创「栖间」空间组件 |

![素构：方案选择、数值输入与信息摘要](docs/screenshots/astryx.jpg)

## 在线工坊与整页样板

- **三层清爽侧栏**：分为「开始与定制 / 日常主力控件 Core / 专项扩展与实验室」，兼容全部 20 个 `#hash` 直达锚点、`/` 搜索、`⌘K` 意图命令中心与顶栏唯一换肤器 `UiAppearancePicker`。
- **[12 套整页样板](https://margetrp-hub.github.io/AI-Design-System/#cases)**：含 8 套旗舰品牌母版（`apple` / `stripe` / `vercel` / `linear` / `astryx` / `kinetic` / `claude` / `ibm`）与 4 套扩展样板（`brutal-drop` / `nexus-command` / `ios-spatial` / `material-flow`），运行于真实 iframe 响应式视口并保留草稿。
- **[场景与登录资产](https://margetrp-hub.github.io/AI-Design-System/#assets)**：提供四面扫描隧道管理员登录、五形态粒子场首页与分屏认证布局（各渲染引擎降级边界见 [平台边界](docs/platforms.md)）。

![完整页面案例与分组导航](docs/screenshots/cases.jpg)
![深网：四面扫描隧道与居中管理员入口](docs/screenshots/admin-login.png)
![星序：企业首页五形态粒子背景](docs/screenshots/particle-home.png)

## 快速启动与项目接入

需要 Node.js `22.12+`：

```sh
git clone https://github.com/margetrp-hub/AI-Design-System.git
cd AI-Design-System
npm ci
npm run build:registry
npm run dev
```

本地预览默认监听 `http://127.0.0.1:4318`。消费项目可通过 `npm run pack:all` 与 `npm run ui -- sync --target <dir> --mode <tgz|workspace|css> --framework <vue|react>` 一键同步锁步包（详见 [接入指南](docs/integration.md) 与 [Releases](https://github.com/margetrp-hub/AI-Design-System/releases)）：

```vue
<script setup lang="ts">
import { UiTheme, UiButton } from '@ai-design-system/ui/core'
import '@ai-design-system/ui/tokens.css'
import '@ai-design-system/ui/core.css'
import '@ai-design-system/styles/languages/astryx.css'
</script>
<template>
  <UiTheme theme="paper">
    <UiButton variant="primary">新建项目</UiButton>
  </UiTheme>
</template>
```

> Tailwind CSS v4 宿主可直接导入 `@ai-design-system/ui/layered.css` 或 `@ai-design-system/react/layered.css`。

## 原生 MCP 与 AI CLI

挂载 [skills/ai-design-system](skills/ai-design-system) 与零依赖 **`ohlao-craft-ui` MCP Server**（[MCP 指南](docs/mcp.md) · [AI 指南](docs/ai.md)），直接按任务意图检索真实导出、生成包含 9 大交互标准的简报并执行双门禁：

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

![流式日志设计实例](docs/screenshots/terminal.png)

> 在线 AI / SSE 演示均为**浏览器模拟实例**；生产环境接入真实 SSE 或 AG-UI 协议请使用 `@ai-design-system/stream`。

## 质量验证与开源许可

```sh
node scripts/bump-version.mjs --check
npm run check
npm run ui -- audit
npm run test:browser
npm run check:packages
```

支持桌面 Web、无边框桌面壳（WebView2 / Electron）与移动 H5（详见 [平台边界](docs/platforms.md) · [实现验证](docs/verification.md) · [架构分层](docs/architecture.md) · [吸收来源](docs/design-absorption.md)）。自有代码采用 [MIT](LICENSE) 许可，第三方声明保留于 `THIRD_PARTY_NOTICES.md`。
