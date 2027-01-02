# Craft UI

**把好的设计做成资产，让人和 AI 都能直接使用。**

跨项目可复用的 **Vue 3 与 React 18/19 分层设计系统与源码组件底座**（仓库 `ohlao/CraftUI` · 作用域 `@ai-design-system/*` · 基线 **`v27.102.3`** · MIT）。

[在线工坊](https://ohlao.github.io/CraftUI/) · [English](README.en.md) · [设计契约](DESIGN.md) · [组件索引](docs/components.md) · [接入指南](docs/integration.md) · [MCP 工具链](docs/mcp.md) · [llms.txt](llms.txt) · [更新日志](CHANGELOG.md)

> **职责边界**：本仓维护跨框架源码组件、W3C DTCG 设计令牌、分层 CSS 与零依赖 AI 工具链；云端站点 **`craft.ohlao.cfd`（联合创意工坊）** 独立负责桌面与智能体在线皮肤包分发。

![Craft UI 在线工坊首页：液态玻璃主舞台、触控微雕控件与实时曲线](docs/screenshots/hero-workshop.jpg)

---

## 核心特性（`v27.102.3`）

| 维度 | 现行规模与工程能力 |
| --- | --- |
| **核心聚焦：Core 30 + 4 套主风格** | 以 **30 个高频生产原语**（`@ai-design-system/{ui,react}/primitives`）和 **4 套主风格**（`paper` / `liquid` / `frost-gold` / `ink`）为默认主线；全库另含 Tier 2 工作台/AI 套件与 Tier 3 可选 Labs 积木（共 610 导出：`310 Vue 3 + 300 React 18/19`） |
| **双端浮层无头原语齐平** | Vue 3 浮层基于 `reka-ui`，React 18/19 核心浮层（`UiDialog` / `UiDrawer` / `UiPopover` / `UiPopconfirm` / `UiDropdownMenu` / `UiTooltip`）对齐官方 `@radix-ui/react-*` 原语，统一 WAI-ARIA 焦点陷阱、Esc 分层退出与视口防溢出定位 |
| **L0–L4 五层无环架构** | [ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md) 严守单向依赖：互斥 CSS 切片（`primitives.css` / `domain.css` / `micro.css`，兼容 `core.css`）+ 分层子路径（`./primitives` / `./domain` / `./charts` / `./kinetic` / `./ai` / `./effects`），由 `npm run check:layers` 持续守护 |
| **独立零依赖 CLI 与原生 MCP** | 提供独立公开包 `@ohlao/craft-ui`（二进制命令 `craft-ui` / `craft-ui-mcp`，支持 `npx @ohlao/craft-ui brief/find/show/audit/optimize/mcp`）、`/llms.txt` 索引、单组件 Markdown 规格与 `$ai-design-system` 便携 Skill，并由 CI 同步运行单测 + Playwright 浏览器 E2E 门禁 |

---

## 仓库分层与 6 个锁步包（`L0–L2`）

仓库采用 Monorepo 锁步发版（日历语义化版本 `YY.MDD.N`，6 个包与根仓始终保持同一版本），源码与打包产物通过 [GitHub Releases](https://github.com/ohlao/CraftUI/releases) 附带 `SHA256SUMS` 与构建溯源分发：

| 层级 | 工作区包 | 职责与核心产物 | 说明文档 |
| --- | --- | --- | --- |
| **L0** | `@ai-design-system/tokens` | 唯一令牌事实源（`tokens.json` → `tokens.css`、`dtcg.tokens.json`、`appearance-presets.js`、4 语种 `i18n`），零内部依赖 | [tokens README](packages/tokens/README.md) |
| **L1** | `@ai-design-system/styles` | Vue / React 共用样式真源：`primitives / domain / micro / core`、`languages/shared.css` + 12 套纯增量 `languages/<design>.css`、轻量 Tailwind v4 `layered-core.css` / 全量 `layered.css` 与 `ai / kinetic / effects / desktop-shell` | [styles README](packages/styles/README.md) |
| **L1** | `@ai-design-system/effects` | 跨框架 SSR 安全纯函数引擎：图表与月历几何、离线二维码、`1.36×` 凸面折射贴图、弹簧微交互与 WebGL2 光学/粒子运行时 | [effects README](packages/effects/README.md) |
| **L1** | `@ai-design-system/stream` | 框架无关 Fetch SSE 帧解析、任务日志会话客户端与可选 AG-UI 事件适配器，零外部依赖 | [stream README](packages/stream/README.md) |
| **L2** | `@ai-design-system/ui` | **310** 个 Vue 3 生产组件（基于 Reka UI 与原生控件），按 `./primitives` / `./domain` / `./charts` / `./kinetic` / `./ai` / `./effects` / `./studio` 分层导出 | [ui README](packages/ui/README.md) |
| **L2** | `@ai-design-system/react` | **300** 个 React 18/19 生产组件（仅依赖 `@radix-ui/react-slot`），与 Vue 保持同源子路径与 API 对齐 | [react README](packages/react/README.md) |

> 完整分层约束与下游适配（L3 主题适配层 / L4 业务视图层）边界见 [ARCHITECTURE-LAYERS.md](docs/ARCHITECTURE-LAYERS.md) 与 [architecture.md](docs/architecture.md)。

---

## 视觉语言与实时主题组合

业务代码只需绑定语义令牌 `--ui-*`，即可在不改组件结构的前提下切换全部 12 套视觉语言、明暗模式、密度与字体；日常项目优先从 **4 套精选主风格** 起步：

| 主题包 ID | 名称 | 视觉语言切片 | 默认色板与核心质感 |
| --- | --- | --- | --- |
| `paper` | **素构 · 温润纸墨** | `astryx.css` | `vermilion` · 宣纸微纹、衬线展示标题、朱印按压 |
| `liquid` | **液态 · 玻璃** | `ios.css` | `ios` · `1.36×` 凸面折射镜片、霜透磨砂、悬浮胶囊 |
| `frost-gold` | **霜降 · 黑金** | `glass.css` | `black-gold` · 深色锁态曜石磨砂、24K 香槟金拉丝棱线 |
| `ink` | **墨界 · 极简工程** | `geist.css` | `neutral-black` · 纯白工程网格、1px 发丝硬边框、零阴影 |

<details>
<summary>展开查看其余 8 套扩展主题包与基线语言（共 12 套 CSS 切片）</summary>

| 主题包 ID | 名称 | 视觉语言切片 | 默认色板与核心质感 |
| --- | --- | --- | --- |
| `frost` | 霜降 · 冰川 | `glass.css` | `glacier` · 冷调冰川琉璃与长虹棱纹 |
| `wasteland` | 废土 · 工业重工 | `carbon.css` | `wasteland-industrial` · 深色直角蓝图与等宽监控台 |
| `tonal` | 彩阶 · 质感层级 | `material.css` | `google` · 无硬框色调分层与胶囊指示器 |
| `atelier` | 织光 · 柔光展陈 | `atelier.css` | `iris` · 舒展字阶、漫射光晕与立体卡片 |
| `pop` | 波普 · 粗野扁平 | `brutal.css` | `pop` · 2px 纯黑实框与零模糊硬偏移投影 |
| `nexus` | 玄枢 · 商业中台 | `nexus.css` | `nexus` · 冷石灰底板与高密经营驾驶舱 |
| `bento` | 便当 · 柔影卡片 | `bento.css` | `bento` · 暖白大圆角便当盒网格与柔影 |
| `obsidian` | 曜石 · 极光终端 | `obsidian.css` | `obsidian` · 纯黑 OLED 终端与极光微描边 |
| `design="base"` | 静序 · 纯平工作台 | `base.css` | `cobalt` / `default` · 零阴影纯平分区与 1px 细框 |

</details>

![视觉语言与页面骨架实时组合器](docs/screenshots/composer-themes.jpg)

---

## 组件三级选型、精密图表与整页样板

| 优先级 | 适用范围 | 代表组件 |
| --- | --- | --- |
| **第一级 · Core 30** | 日常 90% 后台、表单、设置与弹层首选（`*/primitives`） | `UiTheme`, `UiAppearancePicker`, `UiButton`, `UiInput`, `UiSelect`, `UiSwitch`, `UiTabs`, `UiSlider`, `UiNumberInput`, `UiDialog`, `UiDrawer`, `UiPopover`, `UiCommand`, `UiDataTable`, `UiAlert`, `UiToastProvider`, `UiEmptyState`, `UiSkeleton` |
| **第二级 · AI 与工作台** | 智能体对话、任务流、运维监控与精密图表（`*/ai` `*/domain` `*/charts`） | `UiAgentShell`, `UiChatMessage`, `UiThinkingBlock`, `UiApprovalCard`, `UiAiComposer`, `UiTaskLog`, `UiFilterBar`, `UiStatCard`, `UiCalendarMonth`, `UiLiveSpreadChart`, `UiSplitArcChart`, `UiSparkAreaChart` |
| **第三级 · 垂直域与光学实验室** | 明确垂直域或品牌首屏按需点选（**禁止塞入常规后台**） | 10 大行业积木 + `UiLiquidGlassDock`, `UiDitherCanvas`, `UiProgressiveBlur`, `UiRotaryDial`, `UiPullCordSwitch` 及「栖间」空间组件 |

![双弧分段配额环图 UiSplitArcChart 与排期重置日历 UiCalendarMonth](docs/screenshots/charts-quota-calendar.jpg)

工坊内置 **[12 套独立整页样板](https://ohlao.github.io/CraftUI/#cases)**（`apple` / `stripe` / `vercel` / `linear` / `astryx` / `kinetic` / `claude` / `ibm` 等，位于 `apps/catalog/src/cases/`，零体积打入消费包），全部在真实视口中可交互、可切肤：

![12 套独立整页样板画廊](docs/screenshots/cases-gallery.jpg)

---

## 十大交互、文案与信息架构标准

| 标准 | 默认行为契约 |
| --- | --- |
| **1. 自解释** | 砍掉解释界面的啰嗦副标题；靠视觉层级、占位示例、`<kbd>` 键位与 2–5 字精确动词自解释 |
| **2. 渐进式披露** | 首屏只留主舞台与主操作；源码、高级参数、原始载荷按需收入 `UiDrawer` / `UiPopover` / `UiAccordion` |
| **3. 空间连续性** | 页签与底栏使用共享弹簧滑移指示器，切换仅驱动 GPU `transform/opacity` 或 `View Transition`（`0` CLS，保留草稿） |
| **4. 键盘优先与指令化** | `/` 聚焦搜索、`⌘K / Ctrl+K` 命令中心直接执行意图动作、`Esc` 逐层退出，保护中文 IME `isComposing` |
| **5. 乐观更新** | 常规切换、保存、重置与归档 `0ms` 本地即时生效，异步同步并在失败时自动回滚保草稿 |
| **6. 撤销优于确认** | 可逆操作禁用 `window.confirm`；即时生效并弹出可悬停暂停的 `撤销` Toast（`⌘Z / Ctrl+Z`） |
| **7. 边缘状态同等打磨** | 空态纠错检索、等高骨架屏（`0` 跳动）、保留草稿的原地重试，以及 `390px` / 超长译文零溢出 |
| **8. 上下文感知** | 跨页记忆 `Vue | React` 视角、主题模式、筛选条件与滚动锚点 |
| **9. 意图驱动** | 命令面板与 `ui find` 支持按业务意图（如 `撤销`、`键盘指令`、`配额环图`、`排期日历`、`信息重力`）直达目标组件 |
| **10. 信息重力、单义单语与数据降噪** | 大号 KPI 必绑 2–4 字中文眉标；禁异构中点 `·` 拼汤，强制按 L1 主值 / L2 副 KPI / L3 实体操作 / L4 带动作词时间戳拆层；单卡单义单语零回声（中文界面禁 `ACTIVE`/`STANDBY`/`NATIVE CHANNEL`/`OFFICIAL OAUTH`/`Weekly`）；隐藏哈希/UUID/命令路径/内部皮肤 ID 与教学废话；全 0 明细自动折叠且全站统一千分位数字格式 |

---

## 快速开始与项目接入

### 1. 本地运行在线工坊

需要 Node.js `22.12+`：

```sh
git clone https://github.com/ohlao/CraftUI.git
cd CraftUI
npm ci
npm run build:registry
npm run dev
```

打开 `http://127.0.0.1:4318`。

### 2. 安装与接入（推荐从 Core 30 `./primitives` 开始）

**安装路径**：
- **公开 npm（已开放 `publishConfig: public`，含独立 CLI/MCP 包 `@ohlao/craft-ui`，命令 `craft-ui`）**：
  ```sh
  # Vue 3（Core 30 主力包 + 样式 + 词元）
  npm install @ai-design-system/ui @ai-design-system/styles @ai-design-system/tokens vue reka-ui

  # React 18 / 19（Core 30 主力包 + 样式 + 词元）
  npm install @ai-design-system/react @ai-design-system/styles @ai-design-system/tokens react react-dom

  # 零依赖 CLI & 原生 stdio MCP（无需克隆仓库；本地安装后可直接运行 npx craft-ui）
  npx @ohlao/craft-ui brief --framework vue
  npx @ohlao/craft-ui audit ./src --downstream --raw
  ```
- **GitHub Releases 离线/锁版本 `.tgz`（无 npm 依赖）**：从 [GitHub Releases](https://github.com/ohlao/CraftUI/releases) 下载同版本 7 个 `.tgz` 或执行 `npm run ui -- sync --target <dir> --mode tgz --framework <vue|react>`（详见 [接入指南](docs/integration.md) 与 [发版与消费约定](docs/release-and-consumption.md)）。

### 验证分层声明（诚实分级）

| 分层 | 入口 | 验证深度 |
| --- | --- | --- |
| **Tier 1 · Core 30 主力原语** | `./primitives` + `primitives.css` + 4 主风格 | **完整浏览器 E2E（CI 必跑）** + 键盘/焦点/无障碍（a11y）+ Vue (`reka-ui`) / React (`@radix-ui/*`) 浮层行为对等 + 移动端 `390px` 实测 |
| **Tier 2 · AI / 工作台 / 图表套件** | `./ai`、`./domain`、`./charts`、`./kinetic` | 类型检查 + SSR 渲染 + 纯几何/状态机单测 + 重点路径浏览器回归 |
| **Tier 3 · Labs 与垂直域积木** | `./effects`、`./studio`（显式按需引入） | 编译/导出/SSR 级源码校验，**不包含在默认 Core 包中**，常规后台禁止盲目塞入 |

**Vue 3：**

```vue
<script setup lang="ts">
import { UiTheme, UiButton } from '@ai-design-system/ui/primitives'
import '@ai-design-system/styles/tokens.css'
import '@ai-design-system/styles/primitives.css'
import '@ai-design-system/styles/languages/shared.css'
import '@ai-design-system/styles/languages/astryx.css'
</script>
<template>
  <UiTheme theme="paper">
    <UiButton variant="primary">新建项目</UiButton>
  </UiTheme>
</template>
```

**React 18 / 19：**

```tsx
import { UiTheme, UiButton } from '@ai-design-system/react/primitives'
import '@ai-design-system/styles/tokens.css'
import '@ai-design-system/styles/primitives.css'
import '@ai-design-system/styles/languages/shared.css'
import '@ai-design-system/styles/languages/ios.css'

export function App() {
  return (
    <UiTheme theme="liquid">
      <UiButton variant="primary">新建项目</UiButton>
    </UiTheme>
  )
}
```

> 使用 Tailwind CSS v4 时建议导入轻量 `@ai-design-system/ui/layered-core.css` 或 `@ai-design-system/react/layered-core.css`，再按需追加 `languages/<design>.css`（与可选 `kinetic.css` / `effects.css`）；全量兼容入口 `layered.css` 继续保留。

---

## 原生 MCP Server、AI CLI 与工程门禁

接入 [skills/ai-design-system](skills/ai-design-system) 与零依赖 **`ohlao-craft-ui` MCP Server**（支持 Antigravity、Codex、Claude Code、Gemini CLI、Cursor 等，详见 [MCP 接入指南](docs/mcp.md) 与 [AI 协作指南](docs/ai.md)）：

```sh
# 启动原生 stdio MCP Server
npm run ui:mcp

# 体检与查询真实导出（避免编造 props 或令牌）
npm run ui -- doctor
npm run ui -- brief --framework react --page admin --raw
npm run ui -- find --framework vue 配额环图
npm run ui -- show --framework react UiSplitArcChart --markdown

# 静态审美与工程双门禁（支持 --fix 确定性修剪）
npm run ui -- audit src --raw
npm run ui -- optimize src --raw

# 全量构建、分层边界、类型、单测与产物一致性门禁
node scripts/bump-version.mjs --check
npm run check
npm run test:browser
npm run check:packages
```

> 在线工坊中的 AI 对话与 SSE 演示均为**浏览器模拟实例**；生产环境接入真实流式服务请使用 `@ai-design-system/stream`。

---

## 文档索引与开源许可

- [设计契约 DESIGN.md](DESIGN.md) · [五层架构边界](docs/ARCHITECTURE-LAYERS.md) · [仓库分层说明](docs/architecture.md)
- [组件目录与三级指南](docs/components.md) · [接入指南](docs/integration.md) · [平台支持边界](docs/platforms.md)
- [MCP 与 AI 工具链](docs/mcp.md) · [验证记录](docs/verification.md) · [设计吸收来源](docs/design-absorption.md)

自有源码采用 [MIT](LICENSE) 许可；第三方开源与字体声明详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
