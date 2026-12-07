# 设计工坊的组织方式

每项资产包含实现、演示、可查询接口、适用场景和边界。以下是对实际项目规划的吸收，不是复制它们的组件代码。

| 项目 | 核实的组织方式 | 本库怎样吸收 |
| --- | --- | --- |
| [Once UI](https://github.com/once-ui-system/core) | 核心包、开发沙盒、文档站分层；AI manifest 和 task bundles | packages 维护实现，catalog 直接演示，examples 验证安装；tasks.json 给 AI 场景入口 |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | 可组合动效原语，CLI 添加组件 | 自写 UiWordSwitch：稳定宽度、暂停、隐藏停机、减少动态；已有文字/数字/过渡共用规则 |
| [Cult UI](https://github.com/nolly-studio/cult-ui) | 动效、卡片、插画、设备共享文档和 registry 分发 | 原创 UiFoldedNote 和栖间拥有真实 props、slots、状态与例子 |
| [shadcn registry](https://ui.shadcn.com/docs/registry) | 分发组件、hooks、页面、规则；不限 React | 框架明确的生成清单与 CLI；当前为 tgz 分发，未声称兼容 shadcn add |

核对于2026-11-14。Origin UI 原地址现跳转 [cosscom/ui](https://github.com/cosscom/ui)。来源描述来自一手文档，“怎样吸收”是本库的设计判断。

| 层 | 职责 | owner |
| --- | --- | --- |
| Foundations | 语义色、尺寸、字体栈、密度、时间与 W3C DTCG 令牌输出 | packages/tokens（`tokens.json`、`dtcg.tokens.json`、`tokens.css`） |
| Visual languages | 8 套去品牌化纯净中文视觉语言（`base`/`ios`/`material`/`glass`/`geist`/`carbon`/`atelier`/`astryx`），统筹全站外壳、导航与 8 大核心控件解剖 | styles/languages.css、styles/languages/*.css、ui/src/core/theme.ts（`THEME_PRESETS`）、ui/src/core/composition.ts |
| L1 核心基础层（Core Primitives） | Button、Switch、Slider、Input、Select、Tabs、Checkbox/Radio、Table、Dialog、Alert、Theme、Surface、Layout 等原子与通用基础单元 | ui/core、react/core、styles/core.css |
| L2 光学动效层（Optical & Motion） | `UiLens`（`lensDepth` / `lensBend` / `lensDispersion`）、`UiBackdrop`、WebGL2 光学玻璃、着色器抖动与 15+ 精工微交互原语 | effects、styles/effects.css、ui/effects、react/effects |
| L3 业务区块层（Business & Patterns） | 14 种页面骨架与 10 大通用业务域、AI 对话与流式任务日志区块（薄壳区块优先组合复用 L1 基础原语） | ui/src/{maas,ops,platform,governance,billing,workbench,media,ai}、react/*、styles/ai.css |
| Workshop Cases | 8 套零重复旗舰母版页（仅工坊展示） | apps/catalog/src/cases |
| Agent contract | 找到实现、查询类型、选择分层与组合 | registry、scripts/ui.mjs、scripts/mcp-server.mjs、docs/ai.md、skills |

### L1 / L2 / L3 三层组件架构与收敛入口

为控制包体并统一跨主题外观，库内组件按三层职责组织，新接入优先选择 **L1 核心基础原语**，以下历史业务/扩展入口已收敛为薄壳并保留 100% 向后兼容导出（`@deprecated`）：

| 历史/薄壳组件 | 推荐统一入口（L1） | 说明 |
| --- | --- | --- |
| `UiSegmentedControl` | `<UiTabs variant="segment" />` | 内部已复用 `UiTabs` 语义样式与主题胶囊规则 |
| `UiRangeSlider` | `<UiSlider v-model="[start, end]" />` | 内部委托 `UiSlider` 多端点滑块，保留 `v-model:start` / `v-model:end` 适配 |
| `UiIncidentBanner` | `<UiAlert tone="danger" live>` | 内部复用 `UiAlert` 结构与 `#action` 插槽契约 |
| `UiQuotaAlertStrip` | `<UiAlert compact live>` | 内部复用 `UiAlert` 紧凑行结构与语义色变量 |
| `UiRuleAlertBanner` | `<UiAlert>` | 内部复用 `UiAlert` 结构契约与严重级别语义映射 |

站点直接展示组件实现；规则用 Markdown，接口从源码提取。新增设计先决定是变体、组合还是独立组件。视觉语言不是配色包，骨架不是业务应用，原生 token 不是原生组件，工坊案例不侵入消费核心包。

## 工坊导航

入口保持两层：先按内容类型找入口，再在页面内操作具体示例。四个分类可展开，初次进入展开当前分类，总览默认展开通用组件；切换路由和浏览器历史会展开所属组，手动收起当前组仍标记“当前”。资产总览和完整页面案例位于导航顶部；安装与接入固定在桌面侧栏底部，包含框架包与AI Skill。桌面与手机共用同一份分类和路由。

| 分类 | 内容 |
| --- | --- |
| 通用组件 | 按钮与表单、选择与导航、数据与摘要、浮层与面板、状态与反馈 |
| AI 组件 | AI对话与助手、终端与任务日志 |
| 视觉设计 | 视觉语言与布局组合器、配色与语义色 |
| 动效与场景 | 动效与过渡、背景与场景特效、空间与角色 |

导航用用途命名；「栖间」保留为页面内的作品名称。完整视觉语言与配色是两个入口，分类中不混用作品名、框架名和组件类型。侧栏不显示混合单位的数量，具体案例/组件数量留在对应内容页。既有hash链接保持稳定。

吸收外部设计时提取机制，自己重新构图、命名和实现。直接改编代码另行核查许可并留署名。公开可见的品牌页面、付费模板和受限素材不因此进入本库。
