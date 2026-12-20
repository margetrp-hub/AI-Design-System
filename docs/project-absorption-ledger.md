# 全站项目组件吸收台账（Project Absorption Ledger）

> 本文档记录对本地在建自有前端项目源码的盘点结论，以及对应高价值交互、视觉与业务组件向 **`OHLao Craft UI`**（GitHub `AI-Design-System` · npm `@ai-design-system/*`）的吸收边界、落地阶段与设计取舍。现行源码基线已演进至 **`v1.26.0`**（**489 导出**：253 Vue + 236 React，默认精选 4 套主风格 / 完整 12 套 `THEME_PACKS`）；下方各阶段条目保留对应版本当时的核验口径。

## 一、盘点范围与分类原则

- **扫描范围**：`mysss`、`team-platform-next`、`wiki-workbench-desktop`、`image-sub2api-studio`、`doubao-agent-core`、`reg-factory`、`ohlao-sub2api`、`sub2api-horse-arena`、`ohlao-ops`、`ohlao-watch`、`alimpay-go`、`ag-gateway`、`sub2api-release` 共 13 个项目。
- **剔除原则**：强耦合单个业务接口的 CRUD 表单、纯静态展示列表与普通业务弹窗保留在原业务仓库；只吸收跨项目可复用、具有显著交互/视觉/系统感价值且不污染核心包体积红线的原语。
- **分层规则**：
  - **Core / Effects 核心包（`v1.19.0` 立即双端落地）**：零第三方重依赖、可在 10 套主题下统一继承语义 Token、且符合单一包体积预算的通用交互与可视化原语。
  - **无损能力升级（`v1.19.0` 同步增强）**：直接增强现有同名组件（如 `UiUptimeCard` 梯级高度编码、`.ui-breath-strip` 呼吸光带）。
  - **重型/垂直场景（`v1.20.0+` 独立子包或整页案例规划）**：强依赖 `Three.js` / `cannon-es` / `WebCodecs` / `Live2D Cubism` / 重型画布状态机的专项组件，保持与核心轻量包隔离，按需规划独立可选子包或案例样板。

---

## 二、`v1.19.0` 已吸收组件与升级项

| 组件 / 能力 | 归属包 / 分层 | 来源项目与源码参考 | 吸收要点与工程设计 |
| --- | --- | --- | --- |
| `UiSlideToConfirm` | `effects`（Vue / React） | 外部精工交互参考 + 支付/高危二次确认需求（`mysss` 闸门确认） | 支持指针拖拽、键盘 `ArrowRight`/`Enter` 触发、弹性回弹与确认重置，底层计算收束于 `@ai-design-system/effects` `resolveSlideProgress` |
| `UiLiquidActionButton` | `effects`（Vue / React） | 光学流体按钮参考（`liquidglass.onemorethink.dev`） | 指针高光 CSS 变量追踪 + 按压微缩 + 自动适配 `primary`/`glass`/`ghost` 10 套主题表面 |
| `UiDynamicIsland` | `effects`（Vue / React） | `dinggao.design` 灵动状态岛 + `doubao-agent-core` 浮窗状态表达 | `idle`/`live`/`progress`/`success`/`error` 五态弹簧收缩与展开详情、`#actions`/`#detail` 插槽及动态声波指示 |
| `UiPaymentSeal` | `effects`（Vue / React） | `dinggao.design` `motion-payment-seal` + `alimpay-go` 收银核验态 | 交易/审批摘要卡配 SVG 描边印章落印动效、金额与凭证号校验表达 |
| `UiMagneticField` | `effects`（Vue / React） | `dinggao.design` `motion-magnetic-field` + 游标磁吸物理 | 通用磁吸交互容器，基于 `computeMagneticOffset` 驱动位移与可选微倾，触控及 `prefers-reduced-motion` 自动静止 |
| `UiQrCode` | `core/data`（Vue / React） | `mysss` (`apps/web/src/components/ui/QrCodeSvg.tsx`) + `alimpay-go` (`internal/ui/templates/checkout.html`) | 零依赖 ISO/IEC 18004 二维码 SVG（`encodeQrMatrix`，GF(256) Reed-Solomon + 8 路 Mask 择优），可选四角激光扫光线 |
| `UiSparkAreaChart` | `core/data`（Vue / React） | `team-platform-next` (`packages/frontend-shared/frontend/src/components/CockpitTrend.vue`) | 零依赖平滑面积折线图（`sampleSparkSeries`），含描边入场、末点脉冲及悬停/键盘十字准星读数 |
| `UiArcGauge` | `core/data`（Vue / React） | `mysss` (`apps/web/src/components/periop/CaseEdgePerceptionPanel.tsx`) + `ohlao-watch` (`internal/hub/web/index.html`) | 精密 SVG 弧形仪表盘（`describeArcPath`），支持安全绿弧区间、指针/高亮进度条与告警/越界语义色切换 |
| `UiHeartbeatMatrix` | `core/ops`（Vue / React） | `ohlao-ops` (`frontend/features/runtime/runtime-panels.tsx`) + `ohlao-watch` RTT 色阶矩阵 | 高密度守护任务与节点延迟色阶矩阵，聚合健康计数与悬停/键盘焦点详情 |
| `UiDualCompare` | `core/media`（Vue / React） | `image-sub2api-studio` (`src/studio/components/compareOverlay.jsx`) + `ohlao-sub2api` | 支持分屏直拖对比滑块与并排对照双模式切换、按住瞬看对比前、方向键 4% 步进与双槽位扩展 |
| `UiUptimeCard`（`variant="stepped"`） | `core/ops`（升级） | `ohlao-sub2api` (`frontend/src/components/user/monitor/MonitorTimeline.vue`) | 新增 `"stepped"` 变体，使 `ok`/`degraded`/`down`/`maintenance` 在保留色彩语义的同时呈现高度梯级编码 |
| `.ui-breath-strip` | `styles/effects.css`（升级） | `mysss` (`BreathIndicator.tsx`) + `doubao-agent-core` (`styles/breath-indicators.css`) | 卡片顶部 2px 纯 GPU 合成层四态呼吸光带修饰类（`data-tone="info\|success\|warning\|danger"`） |

---

## 三、全站 13 个项目实战组件盘点与 `v1.20.0+` 后续规划

以下实战组件已在各业务仓库稳定运行，因其领域深度或第三方重型渲染/编解码依赖，在本轮记录来源与演进定位，避免破坏 `@ai-design-system/ui` 与 `@ai-design-system/react` 的轻量零依赖预算：

| 来源项目 | 代表组件与源码路径 | 核心亮点 | 下阶段规划 / 归属定位 |
| --- | --- | --- | --- |
| `mysss` | `SmartHelix`（`apps/web/src/components/auth/SmartHelix.tsx`） | Canvas 3D 透视投影（球体三轨、3D 拓扑流、DNA 双螺旋） | `v1.20.0+` 归入 `effects` 可选 WebGL/Canvas 场景 |
| `mysss` | `BedsideMonitorWaveforms`（`apps/web/src/components/clinical/BedsideMonitorWaveforms.tsx`） | 5/6 通道医疗示波监护仪、冻结游标卡尺与伪差屏蔽 | 医疗专业可视化插件（不进通用 core） |
| `mysss` | `SchedulingGanttBoard`、`AgentProposalCard`、`AiDiffAcceptBar` | 多车道防重叠甘特拖拽、AI 多跳推理提案卡、逐段勾选采纳与中文 IME 保护 | `v1.20.0+` 逐步反哺升级 `UiScheduleTimeline` / `UiApprovalCard` / `UiDiffViewer` |
| `mysss` | `ResearchBiostatsPanel`、`TouchNumericStepper`、`SessionLockModal`、`三大墙面终端屏` | 森林图/Nomogram/CONSORT 漏斗、44px 触控步进、公用机防逃逸锁屏、墙面轮巡屏 | 按需抽象统计图块与桌面/大屏案例 |
| `team-platform-next` | `CockpitNumber`、`ActionPolicyTransfer`、`SavedViews`、`NodeRuntimeBoard`、`QuotaBars` | WAAPI 机械数字翻牌、双栏策略穿梭框、筛选视图快照、双窗口额度条与琥珀金指挥舱 | `v1.20.0+` 抽取穿梭框/SavedViews/大屏模板 |
| `wiki-workbench-desktop` | `KnowledgeGraphCanvas`（`ui/graph-canvas.js`）& 深空星云 HUD | 力导向/轨道/成长星河三态 Canvas 2D 星图、1 跳聚焦、时间轴回放与离线 Mermaid 卡片 | `v1.20.0+` 独立知识图谱画布插件 |
| `image-sub2api-studio` / `ohlao-sub2api` | `MaskEditor`、`CanvasPlane`、`WorkflowStoryboard`、`GenerationQueueDock`、`AutoTunePanel` | 三层 Canvas 局部蒙版涂抹、无限画布节点图与血缘连线、分镜轨、可拖拽队列坞 | `v1.20.0+` `@ai-design-system/studio-canvas` 扩展子包 |
| `doubao-agent-core` | `ArtifactStageDrawer`、`PresenceCharacterStage`、`RelationshipMemoryDrawer`、`PetModeOverlay` | `sandbox` iframe 产物画布、Live2D/双缓冲角色舞台、4 环记忆星图、桌面迷你伴侣壳 | `v1.20.0+` 升级 `studio/` 与 `ai/` 交互舞台 |
| `reg-factory` | `ScrcpyPlayer`、`LogView`、`TerminalDrawer`、`TaskHealthSummary`、`MailSmartBody` | WebCodecs 实时投屏与触控映射、结构化 SSE 卡点诊断流、邮件 KV 智能拆解 | 运维/云机专业套件与 `UiLogStreamPanel` 增量加强 |
| `ohlao-sub2api` | `LuckyWheelCanvas`（`apps/haolema/src/engine/wheel/LuckyWheelCanvas.ts`） | 物理阻尼大转盘、扇区防撞三色算法与粒子彩带 | 已消费 `@ai-design-system/effects`，后续可作为营销互动案例 |
| `sub2api-horse-arena` | `LotteryMachineRuntime`、`OfficeDiorama`、`NetbarGameCanvas` | Three.js + cannon-es 刚体扭蛋机、等轴测 3D 微缩工位、像素赛场 Canvas | 强依赖 Three.js，独立保持或作为外部扩展案例 |
| `ohlao-ops` | `OpsLatencyBarChart`、`ErrorFingerprintCard`、`AutoRefreshCountdown` | P50/P90 尾差对比条、错误指纹聚类、叶子隔离倒计时 | `v1.20.0+` 融入 `ops/` 延迟分布与排障卡片 |
| `ag-gateway` | `NodeLatencyPinSelector`（`agapp/ui/index.html`） | 测速、手动锁定线路节点胶囊与轻量日志窗 | 网关路由切换参考，反哺 `UiProxyNodeCard` |
| `sub2api-release` | `ModelSwitchboard`、`EdgeRouterWidget`、`IndustrialGate`、`ThemeCharacterDock` | 厂商轮播交换台、三栏实时网关拓扑、路由机械闸门转场、拖拽伴侣窗 | 官网转化与动效案例（`maas/` + `motion/`） |

---

## 四、`v1.26.0` `image-sub2api-studio`（`image-agent-studio`）与 `craft-workshop`（`ohlao-workshop`）自有成熟资产吸收（2026-12-20，489 导出）

两座维护者自有项目的成熟交互与视觉原语已完成去重盘点并正式回流 `OHLao Craft UI`（避开已有同名/同责的 `UiAgentQueue`、`UiCanvasToolbar`、`UiDualCompare`、`UiMediaGalleryGrid`、`UiLightboxModal`、`UiViewSwitcher`、`UiWorkflowNodeCard`、`UiEvalScoreCard`）：

| 新增组件 / 原语 | 归属包 / 分层 | 来源项目与源码参考 | 吸收要点与跨项目复用价值 |
| --- | --- | --- | --- |
| `computeWordDiff` | `@ai-design-system/effects`（`ux-primitives.js`） | `image-sub2api-studio`（`src/studio/util/uxPrimitives.js`） | 零依赖中英文词级 LCS Diff（40,000 DP 格上限安全回退），支撑所有 AI 审片、提示词改写与审批对比场景 |
| `UiCritiqueCard` | `ai`（Vue / React 双端齐平） | `image-sub2api-studio`（`src/studio/components/AutoTuneCritiqueCard.jsx`） | AI 审片与自动调优诊断卡：支持 `critiquing`/`passed`/`needs-tune`/`error` 四态、轮次与评分轨迹、问题/建议双栏清单、内联 `<ins>`/`<del>` 词级提示词 Diff 与「采纳优化 / 采纳并重跑」动作 |
| `UiPreviewBanner` | `ai`（Vue / React 双端齐平） | `craft-workshop`（`src/ui-portal.js` & `src/ui-admin.js` `.tryon-bar`） | 实时试穿与沙盒预览确认条：支持吸顶/内联、`accent`/`surface`/`warning` 三色调、主次动作按钮与 `Escape` 快捷键退出 |
| `UiThemeTokenEditor` | `ai`（Vue / React 双端齐平） | `craft-workshop`（`src/ui-portal.js` `.tweak-box` 可视化调色台） | TweakCN 风格可视化 `--ui-*` 令牌编辑器：内置 5 套精选预设芯片、6 语义色原生拾取器与十六进制读数、自动对比度实时微型沙箱预览及「重置 / 导出令牌 / 实时试穿」回调 |

**两项目后续衔接策略**：
- `image-sub2api-studio`：后续迭代可直接消费 `@ai-design-system/effects`（`computeWordDiff`）与 `@ai-design-system/react/ai`（`UiCritiqueCard`）替代本地重复实现；其强耦合多画布与 WebCodecs/蒙版重引擎的部分（`MaskEditor`、`CanvasPlane`、`WorkflowStoryboard`）仍留在业务仓，避免污染轻量设计库预算。
- `craft-workshop`：作为轻量 Cloudflare Worker 服务端渲染 HTML 站点，继续保持零前端打包体积并共享同一套 4 主风格与 `--ui-*` 语义色板；未来若扩展 Vue/React 管理端或创作者工作台，可直接复用 `UiPreviewBanner` 与 `UiThemeTokenEditor`。
