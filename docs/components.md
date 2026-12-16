# OHLao Craft UI 组件接口 · 1.21.0

Vue 入口 `@ai-design-system/ui`（支持 `/core`、`/ai`、`/effects`、`/studio` 子路径），React 入口 `@ai-design-system/react`（支持 `/core`、`/ai`、`/effects` 子路径），共用 `@ai-design-system/tokens`（含 W3C DTCG 标准 `dtcg.tokens.json`）与 `@ai-design-system/styles` 的分层样式（`core.css / languages.css / 12 套单语言按需 languages/<name>.css / effects.css / ai.css / studio.css` 或全量 `style.css`）。当前 **248 个 Vue、231 个 React 生产组件（共 479 导出）**；API 表和可操作示例见[在线工坊](https://margetrp-hub.github.io/AI-Design-System/)。源码按 **L1 核心基础 / L2 光学动效 / L3 业务区块** 维护在 `packages/ui/src/<domain>/` 与 `packages/react/src/`，12 套完整案例母版页面（100% 覆盖主力视觉语言）归属工坊 `apps/catalog/src/cases/`。`v1.2.0`–`v1.21.0` 连续完善 **12 套去品牌化纯净中文主题体系**（静序 `base`、液态 `ios`、彩阶 `material`、霜降 `glass`、墨界 `geist`、格构 `carbon`、织光 `atelier`、素构 `astryx`、波普 `brutal`、玄枢 `nexus`、便当 `bento`、曜石 `obsidian`）、12 套规范 `THEME_PACKS`、单主题按需设计契约（`skills/ai-design-system/references/themes/*.md`）、跨全站项目实战组件吸收（见 [project-absorption-ledger.md](project-absorption-ledger.md)）及微交互四问状态机图鉴（见 [microinteractions-catalog.md](microinteractions-catalog.md)）。

## 组件分层与合并推荐入口（479 导出零破坏性收敛）

| 层级 | 范围与推荐入口 |
| --- | --- |
| **L1 核心基础** | `UiTheme`（支持 `theme` 预设键）、`UiSurface`（支持 `lensDepth`/`lensBend`/`lensDispersion`）、`UiButton`、`UiInput`、`UiSelect`、`UiSwitch`、`UiCheckbox`、`UiRadioGroup`、`UiSlider`、`UiTabs`、`UiTable`、`UiDataTable`、`UiDialog`、`UiAlert`、`UiLayout`、`UiQrCode`、`UiSparkAreaChart`、`UiArcGauge`、`UiHeartbeatMatrix`、`UiDualCompare` |
| **L2 光学动效与微交互** | `UiLens`（内部光学层）、`UiBackdrop`、`UiLiquidGlassDock`、`UiOpticalCommandBar`、`UiMagneticVernier`、`UiOrbitalMagnifier`、`UiLiquidMorphButton`、`UiGyroResonator`、`UiDitherCanvas`、`UiProgressiveBlur`、`UiMorphPopover`、`UiSlotCounter`、`UiRotaryDial`、`UiTaglineReveal`、`UiPullCordSwitch`、`UiElasticSlider`、`UiWaveLoader`、`UiMotionSurface`、`UiSlideToConfirm`、`UiLiquidActionButton`、`UiDynamicIsland`、`UiPaymentSeal`、`UiMagneticField`、`UiActionFeedbackButton`、`UiBookmarkToggle`、`UiNotificationBell`、`UiAnimatedChecklist`、`UiPaginationDots`、`UiRippleSurface` |
| **L3 业务区块（含薄壳收敛）** | `UiSegmentedControl`（`@deprecated` → 推荐 `<UiTabs variant="segment" />`）；`UiRangeSlider`（`@deprecated` → 推荐 `<UiSlider v-model="[start, end]" />`）；`UiIncidentBanner` / `UiQuotaAlertStrip` / `UiRuleAlertBanner`（`@deprecated` → 推荐 `<UiAlert>` 搭配 `tone` / `compact` / `live` / `#action`） |

## 1.19.0 跨项目吸收与微交互四问状态机组件（Vue & React 双端齐平）

| 导出 | 接口与边界 |
| --- | --- |
| UiSlideToConfirm | Vue `v-model / @confirm / @reset`、React `confirmed / defaultConfirmed / onConfirm / onReset`、`label / confirmedLabel / threshold(0.86) / resettable`；防误触滑动确认轨，支持拖拽与键盘方向键触发、未达阈值弹回 |
| UiLiquidActionButton | `variant('primary' \| 'glass' \| 'ghost') / size('sm' \| 'md' \| 'lg') / loading`；指针高光坐标追踪行动按钮，自动适配 10 套主题 |
| UiDynamicIsland | `status('idle' \| 'live' \| 'progress' \| 'success' \| 'error') / title / subtitle / progress / expandable / expanded`；胶囊与详情面板弹簧展开多态状态岛 |
| UiPaymentSeal | `status('idle' \| 'processing' \| 'sealed' \| 'failed') / amount / currency / referenceId / sealLabel`；交易核验印章卡与落印 SVG 动效 |
| UiMagneticField | `strength(12) / radius(140) / tilt / disabled`；基于 `computeMagneticOffset` 的有界磁吸微倾容器，触控与减弱动态自动静止 |
| UiQrCode | `value / size(160) / ecc('L' \| 'M' \| 'Q' \| 'H') / scanline / caption`；基于 `encodeQrMatrix` 的零依赖 ISO/IEC 18004 离线真二维码矢量编码器 |
| UiSparkAreaChart | `data / labels / title / unit / tone`；基于 `sampleSparkSeries` 的流光趋势面积图，支持悬停及左右方向键十字准星精确读数 |
| UiArcGauge | `value / min / max / safeRange / warningAt / dangerAt / unit / label`；基于 `describeArcPath` 的精密弧形仪表盘，支持安全绿弧区间与越界变色 |
| UiHeartbeatMatrix | `items / title / columns`；高密度服务心跳与延迟色阶矩阵，点选查看节点实时延迟与诊断备注 |
| UiDualCompare | Vue `v-model:mode / v-model:position`、React `mode / position / onModeChange / onPositionChange`；分屏拖滑与并排对照双模式视觉对比器，支持按住看原样与 4% 键步 |
| UiActionFeedbackButton | `state('idle' \| 'pending' \| 'progress' \| 'success' \| 'error') / variant('send' \| 'download' \| 'toggle') / progress`、emit/callback `trigger / retry / cancel`；严格落地四问状态机（触发→进度→完成→失败原地重试） |
| UiBookmarkToggle | `active / icon('bookmark' \| 'heart' \| 'star') / count / label`；带 GPU 微粒脉冲的收藏切换按钮 |
| UiNotificationBell | `count / max / ringing / label`；未读增量触发摇摆与 `aria-live` 读屏播报 |
| UiAnimatedChecklist | `items / title / showProgress`；带 SVG 对勾描边、文字删除线与完成计数徽标的任务清单 |
| UiPaginationDots | `active / total / label`；弹性胶囊分页圆点指示器，支持左右方向键切换 |
| UiRippleSurface | `disabled / bouncy / as`；指针相对坐标扩散涟漪表面容器，遵循 `prefers-reduced-motion` |
| UiUptimeCard (`variant="stepped"`) | 新增 `variant?: "flat" \| "stepped"`，`stepped` 模式下切片高度随健康状态编码 |

## 1.18.0 真主题 7 维预设（Vue & React 双端 `THEME_PRESETS`）

Vue 与 React 的 `UiTheme` / `themeAttrs` / `themeAttributes` 均支持一行传入 `theme="<preset>"` 自动展开完整 7 维外观参数，同时保留显式单属性局部覆盖能力：

| 预设键 `theme` | 对应视觉语言 | 核心配置摘要 |
| --- | --- | --- |
| `clarity` | `base`（静序 · 纯平工作台） | `cobalt` + `solid` + `geist` + `flat` + `crisp` |
| `liquid` | `ios`（液态 · 玻璃） | `ios` + `liquid` + `clear` (`52%`) + `soft` |
| `frost` | `glass`（霜降 · 冰川） | `glacier` + `frosted` (`76%`) + `gradient` + `manrope`/`space-grotesk` |
| `frost-gold` | `glass`（霜降 · 黑金暗色） | `dark` + `black-gold` + `frosted` (`74%`) + `brushed` + `fraunces` |
| `tonal` | `material`（彩阶 · 质感层级） | `google` + `solid` + `manrope` + `standard` |
| `ink` | `geist`（墨界 · 简约黑白） | `neutral-black` + `solid` + `grid` + `flat` + `crisp` |
| `grid` | `carbon`（格构 · 工业蓝图） | `cobalt` + `solid` + `space-grotesk` + `flat` + `crisp` |
| `paper` | `astryx`（素构 · 温润纸墨） | `vermilion` + `solid` + `paper` + `noto-sans`/`noto-serif` + `stamp` |
| `atelier` | `atelier`（织光 · 柔光展陈） | `iris` + `solid` + `gradient` + `fraunces` + `tactile` + `soft` |
| `pop` | `brutal`（波普 · 粗野扁平） | `pop` + `solid` + `space-grotesk`/`manrope` + `stamp` + `crisp` |
| `nexus` | `nexus`（玄枢 · 商业中台） | `nexus` + `solid` + `manrope` + `flat` + `crisp` |

## 1.8.0 KitesMotion 精工微交互与安全视图过渡

| 导出 | 接口与边界 |
| --- | --- |
| UiPullCordSwitch | Vue `v-model / @change`、React `checked / defaultChecked / onCheckedChange`、`label`；带物理过冲回弹的手工拉绳拨动开关，提供 `role="switch"`、`aria-checked` 与 `Enter`/`Space` 键盘无障碍切换 |
| UiElasticSlider | Vue `v-model / @change`、React `value / defaultValue / onChange`、`min / max / step / unit / label`；带过冲弹性形变胶囊与实时毫米/百分比徽标的渐变轨道滑块，保持标准 `<input type="range">` 语义 |
| UiWaveLoader | `bars / paused / label`；纯 compositor 缩放声波脉冲加载条，默认遵循 WCAG 2.2.2 暂停文案规范且无 `aria-pressed` 冲突，`prefers-reduced-motion` 自动静止 |
| UiAvatar (`fallback` / `data-dense`) | 新增可选 `fallback` 属性（Vue / React），支持 3–5 字符品牌缩写（如 `OHLAO`）自动触发 `data-dense="true"` 紧缩排版，圆框内清晰居中不裁切 |
| `startSafeViewTransition` / `.ui-scroll-reveal` | 导出于 `@ai-design-system/effects` 与 `@ai-design-system/styles/effects.css`；对齐 Modern Web Guidance 的 SSR/减弱动态安全视图过渡，与原生 CSS Scroll-Driven 渐进增强滚动入场动画 |

## 1.7.0 着色器抖动与精工微交互原语（Batch 2）

| 导出 | 接口与边界 |
| --- | --- |
| UiDitherCanvas | `mode('bayer' \| 'halftone') / color / intensity / paused / label`；WebGL2 Bayer 4×4/8×8 有序抖动与半色调网点光场画布，支持指针跟随光影、无 WebGL2 自动降级 Canvas 2D、离屏暂停与 `prefers-reduced-motion` 静态渲染 |
| UiProgressiveBlur | `direction('top' \| 'bottom') / blurPx(18) / height(72) / label`、默认 slot / `children`；4–6 层递增 `backdrop-filter` 配合线性 `mask-image` 渐进景深羽化遮罩，消除毛玻璃一刀切硬边，兼容减少透明实色渐隐回退 |
| UiMorphPopover | `triggerLabel / label`、Vue `v-model:open` / React `open / defaultOpen / onOpenChange`、默认 slot / `children`；胶囊触发按钮以 `cubic-bezier(0.22, 1, 0.36, 1)` 展开为同心圆角内嵌操作面板，支持 `Escape` 与外部点击收拢并归还焦点 |
| UiSlotCounter | `value / decimals(0) / prefix / suffix / label`；数值拆分为十进制独立垂直滚轮列（`0–9` 滑动 + `tabular-nums` 等宽对齐），内部滚轮列 `aria-hidden="true"`，屏幕阅读器仅读取单一格式化终值 |
| UiRotaryDial | Vue `v-model / @change`、React `value / defaultValue / onChange`、`min(0) / max(100) / step(1) / unit / label`；精密刻度环与发光弧阻尼旋钮，支持指针拖拽旋转与上下左右方向键步进，具备完整 `role="slider"` 无障碍语义 |
| UiTaglineReveal | `text / maxWidth('680px') / progress(0..1)`；中段大字逐词聚光揭示组件（`text-wrap: balance`），未传 `progress` 时随滚动通过 `IntersectionObserver` + `rAF` 节流将词元从 `0.28` 平滑点亮至 `1.0` 实色，`prefers-reduced-motion` 下直接全色呈现 |

组合示例：[CraftPrimitivesExamples.vue](../apps/catalog/src/examples/CraftPrimitivesExamples.vue)（挂于 `#motion`）。

## 1.6.1 WebGL2 光学玻璃与零 GC 画布特效

| 导出 | 接口与边界 |
| --- | --- |
| UiLiquidGlassDock | Vue `@select(index, item)` / React `onSelect`、`items / activeIndex / paused / autoCycle`；禁用平面 blur，静态 HiDPI 白底单次上传纹理，WebGL2 胶囊 SDF 五次缓动 + 最高 22% 速度拉伸 + RGB 1.12/1.00/0.88 色散与双菲涅尔亮边 |
| UiOpticalCommandBar | Vue `@command(index, item)` / React `onCommand`、`commands / paused`；深黑点阵画布，精确圆角矩形弧长巡航天蓝白光束与三拍节奏切换 |
| UiMagneticVernier | `minMm(16) / maxMm(85) / valueMm / paused`、Vue `@change` / React `onChange`；49 根发丝刻度高斯距离拉长增亮、等宽 mm 实时读数、水平拖拽接管与指数阻尼回弹 |
| UiOrbitalMagnifier | `title / paused`；纯白底与弥散天蓝光球，WebGL2 解析球面高度场透镜沿闭合 8 字利萨如轨迹巡航与悬停接管 |
| UiLiquidMorphButton | `phase('deploy' \| 'syncing' \| 'complete') / progress / paused`、Vue `@phaseChange` / React `onPhaseChange`；陶瓷白底弹性过冲三态胶囊、波浪进度填充与勾选光环 |
| UiGyroResonator | `paused`；深黑底预分配 `Float32Array` 零 GC 渲染三层轨道环、赤道刻度与 Z 轴景深彗尾光脉冲，悬停实时倾转视角 |

组合示例：[OpticalExamples.vue](../apps/catalog/src/examples/OpticalExamples.vue)（挂于 `#assets`）。

## 1.6 外观选择器与顶栏微交互

| 导出 | 接口与边界 |
| --- | --- |
| UiAppearancePicker | Vue `v-model:open/mode/design/palette/font/fontSize/density`、React `mode/onModeChange/...`；支持 `bundles` 精选组合、`designs` / `palettes` / `fonts` / `densities` 选项、`minFontSize/maxFontSize/fontSizeStep/fontSizeStops`（默认 13–19px）、`inline` 与 `UiPopover` 触发两种形态及 `showReset` |
| UiPageHeader | `title/eyebrow/description`、`sticky/frosted/collapsible/autoHide/windowDrag`、`collapseThreshold/collapseProgress`、`tintColor/contrastThreshold`（调用 `resolveHeaderContrast` 自动反色）；桌面无边框拖拽区需在交互子元素加 `.ui-window-no-drag` |
| UiExpandableSearch | Vue `v-model` + `open/defaultOpen/placeholder/clearable/collapseOnBlur` + `@submit`；React `value/onValueChange/onSubmit`；常态收起为图标按钮，点击展开输入框，Escape 关闭并返回焦点 |
| UiFocusCards | `items: FocusCardItem[]`（含 `primary` 主卡标记）、`label`、Vue `@select` / React `onSelect`；桌面端一大两小非对称主次排版与聚焦虚化，移动端自动单列主卡置顶 |
| UiTabs（v1.6.0 增强） | 新增 `elastic`（默认 true，双弹簧弹性指示器 `trackDualSpringIndicator`）、`edgeFade`（默认 true，横向溢出渐隐 `.ui-scroll-x`）与 `fadeSize` |

组合示例：[AppearanceExamples.vue](../apps/catalog/src/examples/AppearanceExamples.vue)、[NavigationExamples.vue](../apps/catalog/src/examples/NavigationExamples.vue)、[DataExamples.vue](../apps/catalog/src/examples/DataExamples.vue)。

## 0.6 数值、选择与摘要

| 导出 | 接口与边界 |
| --- | --- |
| UiNumberInput | `v-model: number \| undefined`，`label/hint/error/required`，`min/max/step`，`unit/locale/formatOptions`，`name/disabled/readonly`；Reka NumberField 提供键盘和步进语义。输入在失焦或 Enter 时解析、夹到上下限并对齐步长；清空保留 undefined。滚轮不修改值。单位纳入可访问描述；应用仍负责业务校验。 |
| UiRadioGroup | 新增 `variant="cards"` 和 `variant="segment"`，默认 `list` 不变。卡片整面可选，方向键选择并跳过禁用项，沿用原生 radio/name/required；分段用于选值，切换内容页继续用 UiTabs。 |
| UiMetadataList | `label`、`items: {id,label,value}[]`、`emptyText`（默认未提供）；语义 dl/dt/dd，0 显示为 0，null/undefined/空字符串显示占位。以 item.id 命名的插槽可放 Badge、链接等；窄容器改为上下排列。 |

组合示例：[ChoiceExamples.vue](../apps/catalog/src/ChoiceExamples.vue)。通过 `npm run ui -- show --framework vue UiNumberInput` 查询声明；关键词“席位”“卡片”“摘要”可找到组件。上述控件能随全局语言切换，非 Astryx 专用。`design="astryx"` 的共享语言也可用于现有 React 控件。

## 0.3 布局、材质、文字与等待

### 新增可复用组件

| 导出 | 接口与边界 |
| --- | --- |
| UiViewportFrame | `src`、`title`；独立 iframe 保留页面状态，支持390/768/1366/1440/1920预设、自定义宽高、连续宽度、方向、网格和适应/原尺寸。消费方传可信演示URL；不是DPR或原生设备模拟器。8 套零重复旗舰母版页面现归属工坊 `apps/catalog/src/cases/`，不再打入核心组件包。 |
| UiSettingsSection | `title`、可选 `description`、默认插槽；短设置行对齐、分组和留白。宿主负责字段、保存、错误与草稿。 |
| UiMotionSurface | `effect: tilt / magnetic / reveal`、`disabled`、默认插槽；稳定外层命中范围，内部展示层变化，支持减少动态及清理。 |
| UiTextScramble | `text`、`replay`、`duration`；字素分段、短时解码、完整无障碍文本，减少动态直接显示最终值。不要用于金额、错误或日志正文。 |

`UiLayout` 导航插槽的链接/按钮可加 `ui-nav-link`，按语言选择方形连续行、药丸分组或等宽工具导航。不附带业务路由。

### 既有布局与动效

| 导出 / 契约 | 关键接口 | 已实现行为 |
| --- | --- | --- |
| UiLayout | pattern: sidebar / topbar / master-detail / workbench / editorial / bento / settings / split / focused / conversation；label；header/navigation/default/aside/footer slots | 容器响应布局；插槽内容保持挂载，aside 不隐藏；conversation 独立滚动、底部输入slot；不提供路由或业务数据 |
| UiSurface | decoration: none / gradient / fluted / grid / paper / brushed / halftone；material: solid / frosted / glass / liquid；glassVariant: clear / regular；interactive；lensDepth(0.45) / lensBend(0.9) / lensDispersion(1) | Vue & React 双端装饰与光学表面；未传值时跟随主题；液态层只折射背景，不移动文字 |
| UiTextReveal | text；effect: fade / rise / blur；by: word / character / line；replay；duration | 字词行错峰；重播/替换文本不留下旧内容；完整文字只读屏一次 |
| UiNumberTicker | value；duration；decimals；locale；label | 有限数字更新可中断衔接；非有限值显示横线；读屏获取准确终值 |
| UiSpotlight | label；disabled；default slot | 指针光斑和 focus-within 反馈；减少动态禁用移动光斑；内容保留交互 |
| UiMarquee | items: readonly string[]；label；v-model:paused（默认true）；duration；reverse | 播放/暂停、悬停/聚焦暂停；重复轨道隐藏读屏且 inert；减少动态展开静态文本 |
| UiAsyncState | status: idle / pending / refreshing / success / error / cancelled；label；message；progress；retainContent；cancellable；@cancel / @retry；default/loading/error slots | 等待骨架和未知/已知进度，刷新保留内容，失败/取消提供重试；宿主拥有请求和回执 |

`UiTheme` 在 Vue 与 React 双端均支持一键预设 `theme`（`clarity` / `liquid` / `frost` / `frost-gold` / `tonal` / `ink` / `grid` / `paper` / `atelier` / `pop` / `nexus`），以及 `design`、`font`、`headingFont`、`material`、`glassVariant`（clear清透 / regular柔透，默认regular）、`transparency`（0–100）、`decoration`、`buttonFeel`、`motion`，全部通过注入与 portal 外壳传播。`design` 当前 10 套去品牌化视觉语言取值见 `compositionChoices.design`；可独立组合，完整初始方案由 `designRecipes` 导出，快捷预设由 `THEME_PRESETS` 导出。旧 `skin` 仅兼容，工作台不再提供项目预设选择。

`DesignRecipe = {version:1,name,layout,theme,override}`；`parseDesignRecipe(objectOrJson)`验证字段、枚举、字号1–1.2、透明度0–100与名称，返回规范配置，出错抛异常，不接受任意CSS/HTML。局部使用 `<UiTheme v-bind="{...recipe.theme,...recipe.override}">`。`layoutGuides` 给出任务建议和来源。

库CSS还提供 `.ui-section` / `.ui-section-heading`（连续编辑区）和 `.ui-scene`（整页背景），这些类依赖最近UiTheme的视觉语言；无须复制预览页CSS。核心包不强绑字体，请按需安装对应 `@fontsource/*` 家族或使用系统字体回退，详见接入文档。

conversation 的默认桌面高度为680px，可在布局元素覆盖 `--ui-layout-height`；输入放footer，消息放默认slot，列表放navigation，辅助状态放aside。手机改成自然高度，消息区有480px滚动上限；宿主持有每个会话的消息/草稿并决定滚动、发送和请求状态。聚焦入口可省略navigation与aside；split省略navigation时仍保持双栏。

## 基础输入接口

| 导出 | 关键接口 | 行为 |
| --- | --- | --- |
| UiButton | variant: primary / secondary / outline / ghost / danger / link；size: sm / md / lg / icon*；loading；block；holdDuration；@holdConfirm | 默认 type=button；加载防重复；block 支持长译文自动换行；holdDuration 支持可取消长按确认 |
| UiInput | v-model: string；label；hint；error；required | 原生 input 属性透传，关联标签与错误 |
| UiTextarea | 同上；rows | 原生多行输入、保留调整高度能力 |
| UiField | label；hint；error；required；slot {id, describedby, invalid} | 复用字段外壳，宿主将 slot 属性传入自定义控件 |
| UiSelect | v-model: string；label；options: {value,label}[]；placeholder；hint；error；required | 原生 select；支持占位、提示/错误关联与原生属性透传 |
| UiCheckbox | v-model: boolean / indeterminate；label；hideLabel；name；value；required；disabled | 半选、键盘、表单隐藏输入 |
| UiRadioGroup | v-model: string；label；options: UiOption[]；name；required；disabled | 原生同组 radio，方向键、禁用跳过、表单提交 |
| UiSwitch | v-model: boolean；label；disabled | 布尔选择；保存策略由宿主决定 |
| UiCopyButton | text；label；@copied；@error | 成功回执后反馈、错误重试、切换内容或卸载清理过时结果 |

## 选择与导航

| 导出 | 关键接口 | 行为 |
| --- | --- | --- |
| UiCombobox | v-model: string；label；options；loading；error；remote；@search；@retry | 本地按 label/description 筛选；remote 时仅展示宿主结果；搜索不直接保存业务 |
| UiDropdownMenu | items: UiMenuItem[]；label；@select(id)；默认 slot 为触发器 | 禁用、分隔、危险项、键盘与焦点返回；shortcut 仅展示，不注册全局快捷键 |
| UiTabs | v-model: string；items: UiTab[]；label；variant: line / segment；activationMode；elastic；edgeFade；hidePanels | 具名 slot 对应 value；默认 slot 收到 {value}；隐藏面板退出焦点顺序；`variant="segment"` 为分段切换统一入口（替代 `UiSegmentedControl`） |
| UiAccordion | v-model: string[]；items: UiAccordionItem[] | 多项展开，具名 slot 对应 value；展开高度与减少动态 |
| UiBreadcrumbs | items: {label,href?}[]；label | 前级原生链接，末级 aria-current；路由拦截由宿主维护 |
| UiSeparator | label? | 普通分隔或带文字分隔 |

`UiOption = {value,label,description?,disabled?}`。`UiMenuItem = {id,label,shortcut?,disabled?,danger?,separator?}`。`separator` 在该项之前插入分隔。

## 浮层与反馈

| 导出 | 关键接口 | 行为 |
| --- | --- | --- |
| UiTooltip | text；side；delay；默认 slot 为触发器 | hover / focus 说明，非交互内容 |
| UiPopover | v-model:open；label；side；align；trigger / default / close slots | 交互弹出层，碰撞、主题继承；default slot 提供 close() |
| UiPopconfirm | v-model:open；title；description；tone；confirmLabel；cancelLabel；loading；@confirm / @cancel | 贴近触发点的二次确认气泡（`role="alertdialog"`），减少视线跳转；复杂编辑改用 UiDialog |
| UiDialog | v-model:open；title；description；preventClose；returnFocus；@closeRequest | 草稿保护，焦点约束与返回；trigger / footer slots |
| UiDrawer | 同 Dialog；side: right / bottom | 复用 Dialog 生命周期；不是拖拽手势式移动端 sheet |
| UiBadge | tone: neutral / accent / info / success / warning / danger；color?: CategoryColor | color 用于分类；非 neutral 的 tone 优先，必须提供文字 |
| UiAlert | title；description；tone: neutral / info / success / warning / danger；live；compact；as；title / description / action slots | 持续消息（L1 统一入口，替代 `UiIncidentBanner` / `UiQuotaAlertStrip` / `UiRuleAlertBanner`）；live 时宣读，危险错误用 alert |
| UiToastProvider | duration；label；scoped slot / useToast | 隔离通知队列；暂停、滑动、关闭与清空 |
| UiSkeleton | lines；avatar | 仅装饰占位，加载所属区域自行设置 aria-busy |
| UiProgress | label；value: number / null；max；color?: CategoryColor | 数值夹在 0..max；null/非有限数值、总量≤0 表示未知，无伪造百分比 |
| UiAvatar | name；src；size: sm / md / lg；color?: CategoryColor | 图片失败或缺失回退姓名缩写 |
| UiEmptyState | title；description；default slot | 放入真实下一步动作 |

`UiToastProvider` 包在会调用通知的子组件之外：

```vue
<UiTheme skin="console" palette="iris">
  <UiToastProvider><YourPage /></UiToastProvider>
</UiTheme>
```

在 `YourPage` 中 `const {notify,dismiss,clear}=useToast()`；`notify({title,description?,tone?,duration?})` 返回 ID。只能在真实操作回执后显示成功。长时间错误保留在表单或任务旁；不只依靠会消失的通知。

## 追加的可复用控件

| 导出 | 接口 | 已实现边界 |
| --- | --- | --- |
| UiSlider | v-model: number[]；label；min / max / step；unit；@commit | 单值或区间统一入口（替代 `UiRangeSlider`），键盘、指针与提交事件；支持数组中的多个滑块 |
| UiPinInput | v-model: string[]；label；length；mask；disabled；name；error；@complete(string) | 数字分格、粘贴、前导零与中间空位；填满只发 complete，验证请求归宿主 |
| UiTagsInput | v-model: string[]；label；max；disabled；name | Enter/逗号添加，粘贴、去重、删除与数量限制；重复/超量显示错误 |
| UiCommand | v-model:open；items: UiMenuItem[]；title；description；@select(id) | 搜索、空结果、键盘与焦点返回；宿主绑定快捷键与执行动作 |
| UiFilePicker | v-model: File[]；label；accept；maxBytes；maxFiles；multiple；disabled；@reject | 选择/拖放/移除、类型与大小/数量校验、去重；整个失败批次保留原选择，可重选；不调用上传接口 |
| UiResizable | label；defaultSize；minSize；direction；@resize；first / second slots；ref.reset() | 双栏拖动、键盘调整、按钮/双击重置；窄容器上下堆叠且保留内容；非虚拟布局引擎 |

文件类型校验是前端用户体验，上传服务仍须独立检查内容与权限。`File[]` 只驻留当前组件状态，不自动上传或保存磁盘。验证码不记录到日志或存储；示例只显示输入位数。

追加选型核对：官方 [shadcn-vue Command](https://www.shadcn-vue.com/docs/components/command)、[Pin Input](https://www.shadcn-vue.com/docs/components/pin-input)、[Reka Tags Input](https://reka-ui.com/docs/components/tags-input)、[Splitter](https://reka-ui.com/docs/components/splitter)，并核对本地 Reka 2.11.0 实际 API。使用官方依赖和自有适配/CSS，没有复制付费模板或受限组件包。

## 数据与主题接口

### UiTransition

`preset: fade / slide / scale / page`；`mode: default / out-in / in-out`；`appear`；`returnFocus?: HTMLElement`；`afterEnter / afterLeave`。基于 Vue Transition，slot 必须是单个 DOM 根或单根组件。`v-show` 保留草稿实例，`v-if` 卸载时数据须由宿主持有。退出开始即置 inert/aria-hidden，退出取消时恢复原属性；关闭包含焦点的内容时传 returnFocus，让焦点回到触发器。

采用当前主题的 normal 进入、fast 退出和 ease；slide 位移 8px，scale 为 0.98，prefers-reduced-motion 下关闭移动与过渡。不增加业务延迟或完成计时器。不包裹已有 Reka 弹层再竞争其生命周期；Dialog/Drawer/Popover 继续使用自己的存在与焦点机制。示例见工作台“动效与过渡”。

| 导出 | 关键接口 | 行为 |
| --- | --- | --- |
| UiTable | caption；head / default slots | 原生比较表面、局部横滚 |
| UiPagination | v-model: number；v-model:pageSize；total；pageSizes；disabled | 页码从 1 开始；总量变化时夹取有效页；每页变化回第一页 |
| UiDataTable | rows；columns；rowKey；caption；searchable；selectable；loading；error；@retry | 本地搜索、排序、分页、稳定 ID 跨页选择、错误恢复 |
| UiPanel | title；description；color?: CategoryColor；actions / default slots | 连续工作面、统一内边距；可选分类色顶线与标题底色 |
| UiTheme | theme；design；palette；mode；density；scale；material；glassVariant；decoration；font；headingFont；buttonFeel；motion | 双端一键 7 维预设与局部单属性覆盖及浮层继承；不污染宿主全局 reset |

### DataTable 接入

```vue
<UiDataTable :rows="rows" :columns="columns" row-key="id" caption="空间列表"
  v-model:query="query" v-model:sort="sort" v-model:page="page"
  v-model:page-size="pageSize" v-model:selected="selected" selectable
  :loading="loading" :error="error" @retry="loadRows">
  <template #cell-status="{value}"><UiBadge>{{value}}</UiBadge></template>
  <template #toolbar><UiButton @click="create">新建</UiButton></template>
  <template #selection="{ids,clear}"><UiButton @click="process(ids)">处理选中项</UiButton></template>
</UiDataTable>
```

`columns: DataColumn<Row>[]`：key、label、sortable?、numeric?、format?。格式函数接收原值和行；排序使用原值，不使用格式化字符串。null/undefined 显示“—”并排在排序末尾。rowKey 必须是唯一稳定的 string/number，不能是当前行序号。

服务端分页使用 `manual` 与 `:total="serverTotal"`，传当前页 rows；库不重复进行本地筛选/排序/分页。宿主监听 query/sort/page/pageSize，控制请求、过期响应和真实总量。失败传 error、保留上次 rows，retry 重新请求；loading 不会抹掉已读数据。

选中 ID 在换页和搜索后保留；“选择本页”只影响当前可见行。切换账号/租户/数据域或删除记录后，由宿主清理 selected，避免旧作用域选择。库不执行删除、权限或计费。未实现列虚拟化、列拖拽、编辑单元格、分组透视。

### 主题组合

结构：console / workspace / warm。配色：default / cobalt / iris / dream-pink / powder-blue / yellow-violet / jade / black-gold / neutral-black。配色覆盖颜色，结构保留圆角、间距、字号、阴影。三套结构与八套指定配色不是 24 套不同设计系统。

`mode: light / dark`；`density: comfortable / compact`；`scale: 1..1.2`。CSS 使用 `--ui-*`，允许在主题作用域覆写。浮层由 provider 继承参数；自定义 CSS 变量覆盖还需同步到 portal 或使用正式 token。

框架边界见 platforms.md。验收范围见 component-qa.md，实际通过记录见 verification.md。

### 组件色彩搭配

`CategoryColor = blue | violet | teal | amber | rose | lime`。通过 `@ai-design-system/tokens` 的 `colorRecipes.workbench / soft / garden` 获得预设搭配（label 与 colors），再按稳定对象 ID 分配颜色。`resolveTokens` 和 `getNativeTokens` 都返回 `category-颜色-soft/ink/solid`，Web 对应 `--ui-category-*`。同对象使用一致分类色，状态用 tone；具体应用见 [DESIGN.md](../DESIGN.md)。

## 0.4 新增可复用组件

0.4 的基线为62个Vue、18个React；0.5 增至67个Vue。同名接口有框架差异，完整props/events/slots由 [机器索引](../registry/manifest.json) 提取；先用 `npm run ui -- show --framework vue UiTaskLog` 查询，不能把Vue的字段直接传给React。

| 组件 | 用途 / 重要入口 |
| --- | --- |
| UiBackdrop | kind=rays/grid/particles/nebula；paused/intensity/speed/color；Vue expose retry、React retryKey |
| UiAuthCharacters | mode=idle/typing/password/reveal；paused；只接收状态，不读取密码 |
| UiAuthLayout | visual/default/footer分区；响应式左右入口；认证业务由宿主处理 |
| UiGlowBorder | paused/color/duration；可暂停流光边框 |
| UiSignalOrbit | nodes/selectedId/paused；固定位置选择与装饰轨道分离 |
| UiCommandDock | Vue v-model，React value/onValueChange；键盘定位与移动指示器 |
| UiTerminal | lines/title/live；轻量静态或宿主日志文本 |
| UiTimeline | steps 与当前/失败状态；动作由宿主执行 |
| UiAiComposer | 上下文、提示词、附件/工具插槽；IME、发送与停止；宿主拥有请求 |
| UiAiSuggestion | before/after/busy/error；应用/放弃/重试，草稿和保存归宿主 |
| UiToolActivity | running/success/error/approval/unknown/paused/cancelled；paused 继续同一流，cancelled 重新运行，unknown 先核对 |
| UiTaskLog | entries、shell=mac/windows、status/connection；时间/级别、筛选/复制、跟随与取消/续接动作 |

任务日志的Vue动作用 canCancel/canResume/canPause/canRetry 控制并监听事件；React使用可选onCancel/onResume/onPause/onRetry。maxVisible默认500，entries是宿主保留的日志；复制涵盖所有保留的匹配项而非只有可见的500条。每条都有稳定id、time、level、message；HTML和ANSI不会被执行。详见 [传输协议与保留策略](../packages/stream/README.md)。

新增的原创 Vue 组件：UiStudioAvatar（name/color/state/size）、UiStudioScene（members/selectedId/select）、UiStudioWorkbench（header/default/inspector/footer）、UiWordSwitch（words/interval/paused）、UiFoldedNote（title/label/v-model:open/default/detail）。分别位于 `studio`、`effects`、`core` 子路径导出，示例见 apps/catalog/src/StudioExamples.vue。旧非商业复刻包已移除。
