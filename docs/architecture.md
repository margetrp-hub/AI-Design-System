# Craft UI 工坊组织与架构分层

**`Craft UI`**（作者 `OHLao`，GitHub 仓库 `ohlao/CraftUI`，npm 包作用域 `@ai-design-system/*`）将每项设计资产收口为“自有实现 + 工坊演示 + 机器可查接口 + 审美与体积门禁”；严格无环依赖边界规范见 [ARCHITECTURE-LAYERS.md](ARCHITECTURE-LAYERS.md)，与云端在线主题/皮肤包发布订阅站 **`craft.ohlao.cfd`（联合创意工坊）** 职责明确区分（本仓负责跨项目 Vue/React 源码组件与设计令牌底座，后者负责客户端皮肤包在线分发）。

以下是对外部设计系统规划机制的吸收，不包含上游组件源码复制：

| 项目 | 核实的组织方式 | 本库怎样吸收 |
| --- | --- | --- |
| [Once UI](https://github.com/once-ui-system/core) | 核心包、开发沙盒、文档站分层；AI manifest 和 task bundles | `packages/*` 维护实现，`apps/catalog` 直接演示，`examples` 验证独立安装；`tasks.json` 给 AI 场景入口 |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | 可组合动效原语，CLI 添加组件 | 自写 `UiWordSwitch` 等原语：稳定宽度、暂停、离屏停机、减少动态；文字/数字/过渡共用合成器规则 |
| [Cult UI](https://github.com/nolly-studio/cult-ui) | 动效、卡片、插画、设备共享文档和 registry 分发 | 原创 `UiFoldedNote` 和「栖间」拥有真实 props、slots、状态与例子 |
| [shadcn registry](https://ui.shadcn.com/docs/registry) | 分发组件、hooks、页面、规则；不限 React | 框架明确的生成清单（`registry/manifest.json`）与 CLI / 原生 MCP；采用同版本 `.tgz` 锁步分发 |

核对于 2026-11-14（2026-12-20 随 `v1.27.0` 架构对齐更新）。Origin UI 原地址现跳转 [cosscom/ui](https://github.com/cosscom/ui)。

## 仓库模块分层（`L0–L4` · 602 导出）

| 层 | 职责 | 唯一 Owner |
| --- | --- | --- |
| Foundations (`L0`) | 语义色、尺寸、字体栈、密度、动效曲线、22 套色板、12 套 `THEME_PACKS`（默认精选 4 套主风格 + 6 颗点缀色 + 3 字体）与 W3C DTCG 令牌输出 | `packages/tokens`（`tokens.json`、`dtcg.tokens.json`、`tokens.css`、`appearance-presets.js`、`i18n.js`） |
| Visual languages (`L1`) | **12 套去品牌化中文视觉语言切片**（`base` / `ios` / `material` / `glass` / `geist` / `carbon` / `atelier` / `astryx` / `brutal` / `nexus` / `bento` / `obsidian`），统筹外壳、导航与核心控件解剖结构（映射表见 [DESIGN.md](../DESIGN.md)） | `packages/styles/src/languages/*.css` → `languages.css` / `languages/*.css`、`packages/ui/src/core/theme.ts`、`packages/ui/src/core/composition.ts` |
| 核心基础层 (`L1/L2` Primitives) | 日常 90% 页面必用的约 30 个高频核心原语（Button、Input、Select、Switch、Slider、Tabs、Checkbox/Radio、DataTable、Dialog、Drawer、Popover、Alert、Theme、AppearancePicker、Surface、Layout 等） | `packages/ui/primitives`、`packages/react/primitives`、`packages/styles/src/primitives/*.css` → `primitives.css`（`core.css` 兼容） |
| 光学动效层 (`L1/L2` Optical & Motion) | `UiLens`（`lensDepth` / `lensBend` / `lensDispersion`）、`UiBackdrop`、15+ WebGL2 光学玻璃、着色器抖动与物理微交互原语 | `packages/effects`、`packages/styles/src/effects.css` → `effects.css`、`packages/ui/effects`、`packages/react/effects` |
| 业务与 AI 区块层 (`L2` Domain & AI Suites) | 14 种页面布局骨架、Agent UI 对话与任务日志套件、10 大通用业务域积木（薄壳区块优先组合复用 Primitives 基础原语） | `packages/ui/src/{ai,workbench,maas,ops,platform,governance,billing,media}`、`packages/react/src/*`、`packages/styles/{domain,ai}.css` |
| Workshop Cases | **12 套整页工坊样板**（含 8 套旗舰品牌吸收母版 + 4 套扩展行业样板，仅工坊演示，零体积打入消费包） | `apps/catalog/src/cases`（`design-cases.ts`） |
| Agent Contract & Gates | 接口提取、三级选型引导、10 大交互与信息架构标准契约（`interactionStandards`）、意图词检索、`doctor` 体积预算、`audit` 反 AI Slop 与 `optimize` 主动优化 | `registry/manifest.json`、`scripts/ui.mjs`、`scripts/mcp-server.mjs`、`docs/ai.md`、`skills/ai-design-system` |

### 使用者与 AI 的三级选用纪律 + 历史薄壳收敛

对外选型按 **「第一级 Core 日常主力件 → 第二级 AI 与工作台套件 → 第三级 行业积木与光学/着色器实验室（按需克制选用）」** 推进；库内以下历史业务/扩展入口已收敛为 L1 薄壳并保留 100% 向后兼容导出（`@deprecated`）：

| 历史/薄壳组件 | 推荐统一入口（L1） | 说明 |
| --- | --- | --- |
| `UiSegmentedControl` | `<UiTabs variant="segment" />` | 内部复用 `UiTabs` 语义样式与主题胶囊规则 |
| `UiRangeSlider` | `<UiSlider v-model="[start, end]" />` | 内部委托 `UiSlider` 多端点滑块，保留 `v-model:start` / `v-model:end` 适配 |
| `UiIncidentBanner` | `<UiAlert tone="danger" live>` | 内部复用 `UiAlert` 结构与 `#action` 插槽契约 |
| `UiQuotaAlertStrip` | `<UiAlert compact live>` | 内部复用 `UiAlert` 紧凑行结构与语义色变量 |
| `UiRuleAlertBanner` | `<UiAlert>` | 内部复用 `UiAlert` 结构契约与严重级别语义映射 |

## 工坊导航与全局换肤秩序

- **唯一全局外观入口**：顶栏右侧 `UiAppearancePicker` 统一掌管全站主题切换（默认直出 `paper` / `liquid` / `frost-gold` / `ink` 4 套精选主风格 + 6 颗点缀色 + 3 字体 + 明暗切换），深度探索全部 12 套风格与 22 套色板收归 `#compose` 组合器，不再在总览页重复堆叠第二套主题工具条。
- **清爽三层侧栏导航（100% 兼容全部 20 个 `#hash` 直达路由）**：

| 导航分组 | 核心频道与收口范围 |
| --- | --- |
| **开始与定制** | 总览与精选（`#overview`，含 4 大主风格实时体验与 Core 30 精选速览）、整页样板（`#cases`，12 套）、主题与组合器（整合 `#compose` 与 `#themes`） |
| **日常主力控件（Core）** | 按钮与表单（`#forms`）、导航与浮层（`#navigation` / `#overlays`）、数据与工作台（`#data` / `#workbench`）、状态与页面区块（`#feedback` / `#blocks`） |
| **专项扩展与实验室** | AI 与流式套件（`#ai` / `#agent` / `#logs`）、光学与动效实验室（`#optical` / `#motion` / `#craft` / `#assets` / `#studio`），安装指南（`#install`）固定可达 |

所有原有 20 个 `#hash` 链接、`?demo=<ComponentName>` 精确定位与移动端抽屉共用同一路由契约；「栖间」保留为 `#studio` 内的原创空间作品名称。吸收外部设计时只提取交互与排版机制独立实现，公开可见的品牌资产、付费模板与受限素材不进入本库。
