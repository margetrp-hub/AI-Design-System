# 设计吸收与来源

本库将机制和经验变成自己的可复用实现。最近核对日期为 2026-12-20，品牌启发不代表品牌授权或官方合作。

## 自有实现

栖间 UiStudioAvatar / Scene / Workbench 是原创 SVG、CSS 家具和空间构图：圆角机器人、拱窗、木质桌面、绿植与成员详情。未使用 workstation-teacher 的绘制、角色、家具或代码。原非商业复刻已从本发行移除。

UiWordSwitch 和 UiFoldedNote 分别吸收文字切换、纸张折角与渐进展开的机制，用自有 Vue/CSS 实现。没有复制 Once UI、Motion Primitives 或 Cult UI 源码。组织方式见 [architecture.md](architecture.md)。

背景光束、登录角色和分屏入口来自维护者自有项目的可复用视觉代码；在此抽离业务，统一生命周期。深网 `grid` 保留自有管理员登录页的四面透视网格和往返扫描；星序 `particle-field` 保留旧 OHLAOO.COM 企业首页的五形态粒子坐标，以无 Three.js 依赖的 WebGL 点渲染实现。它们分别展示为完整居中登录与首页背景，不再与左右分屏人物入口混用。轻量星尘 `particles` 仍是独立资产。未打包 ReactBits 代码或受限素材，未包含原业务登录、风控、域名探测或接口。

## 参考与改编

| 来源 | 用途 / 边界 |
| --- | --- |
| [shadcn/ui](https://github.com/shadcn-ui/ui)、[shadcn-vue](https://github.com/unovue/shadcn-vue) | 源码所有权与语义 token 思路；Vue 使用 Reka，React 有自己的接口 |
| [Magic UI](https://github.com/magicuidesign/magicui/tree/6f7b531e77659855d4bc1bec8e20fdb0c8199b20) | 轨道构图适配；MIT 署名与全文在 styles/THIRD_PARTY_NOTICES.md |
| [awesome-design-md](https://github.com/VoltAgent/awesome-design-md/tree/fcc70284932276d085f01ef9f83edde90b1258cb) | 第三方品牌分析，交叉对照官方设计系统；未复制品牌资产 |
| [Geist](https://vercel.com/geist/introduction)、[Carbon](https://carbondesignsystem.com/)、[Material](https://m3.material.io/) | 墨界、格构、彩阶的层级与形态启发，独立 CSS |
| [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials) | 悬浮控件透明度、边缘和阅读分层；Web 近似，不是原生光学 |
| [Shadcn Admin](https://github.com/satnaing/shadcn-admin)、[Tailark](https://github.com/tailark/blocks)、[assistant-ui](https://github.com/assistant-ui/assistant-ui) | 设置、分屏、会话布局关系；独立实现，不复制应用后端或品牌 |
| [Arc UI](https://uiarc.dev/)（[kuratlielia/uiarc](https://github.com/kuratlielia/uiarc)） | 产品级控件微物理（`0.97` 按压弹簧、`@media (hover: hover)` 悬停隔离、`aria-busy` 焦点保留）、Stage-first 纯净舞台与 AI-Native 分发（`/llms.txt` + 单组件 Markdown 规格）；Free 层（125 组件 + 22 Blocks）为 **MIT**，**Arc Pro**（145 组件 + 132 Blocks）为商业专有许可（严禁再分发或复刻 Pro 源码），本库 100% 独立实现 |
| [React Bits](https://reactbits.dev/)、[Animate UI](https://animate-ui.com/)、[Motion Primitives](https://motion-primitives.com/)、[Cult UI](https://cult-ui.com/)、[Aceternity UI](https://ui.aceternity.com/)、[Libraries.dev](https://libraries.dev/) | 动效物理机制与微交互阻尼参考；其中 `React Bits` 与 `Animate UI` 为 `MIT + Commons Clause`（严禁作为组件库再分发），`Aceternity` / `Cult` / `React Bits` 另含商业 Pro 层，本库 100% 自有源码实现，零外部源码搬运 |

## 视频经验与技巧吸收（2026-11-15）

视频用于学习交互、排版和小技巧，整合到现有组件、样式和 Skill；不是“一条视频新增一个案例”。原始视频及抽样画面仅保留在维护者本地学习区，不进入公开包。“观察”指实际提链后查看画面与字幕；综合建议不声称是作者原话或全片逐字转写。

| 学习来源 | 观察与吸收位置 |
| --- | --- |
| [小刷AI全栈：16种UI动效](https://v.douyin.com/0G0ww4UcCe8/)（[另一个分享链接](https://v.douyin.com/hv67X-x3hv8/)） | 抽样看到光斑、滚动揭示、磁吸、倾斜、文字解码、骨架流光、数字变化和缓动等。补入 `UiMotionSurface` / `UiTextScramble`，其余复用已有 spotlight、ticker、marquee、loading；不把所有效果叠在一个页面。 |
| [小刷AI全栈：提示组件](https://v.douyin.com/wHXP6wa7SeA/) | Tooltip、Toast、Alert、Modal、Popconfirm 的打扰程度和用途不同；按内容复杂度和上下文选择弹层。复用现有浮层与反馈组件，Skill 强调草稿、恢复、明确动作标签。 |
| [设计碎碎念：商业UI质感](https://v.douyin.com/V8eLesalzTw/) | 深色底、局部高亮和轻微材质服务信息层级；主数值、单位和辅助信息需要不同权重。整合进视觉语言和组件配色指导，保留既有对象分类色接口。 |
| [设计师PPM：运动曲线](https://v.douyin.com/mK5L1Uy1jeQ/) | 线性、缓入、缓出、缓入缓出和自定义曲线对应不同运动过程。补入 Skill 的按动作选曲线规则；教程参数不当成统一常量。 |
| [IT民工贾大兵：UI控件分享](https://v.douyin.com/3Wtk2VuHj6g/) | 抽样包含空气指标、步数和习惯类控件；提炼场景→操作→反馈，复用数字、进度和趋势组件，不新增没有业务用途的整页。 |
| [IT民工贾大兵：动效库](https://v.douyin.com/AhTOfqtWJBw/) | 画面展示 MetalForge 的粒子、流体、玻璃和参数即时预览；吸收材质参数可调的组织方式。未复制或分发该库代码，效果视频不能证明运行性能或许可。 |
| [林逸AIGC：按钮手感](https://v.douyin.com/zukCTWdZtXg/) | 点赞反馈、提交状态形变、弹性开关与长按确认；提炼触发/运动对象/终态/取消路径。技能明确成功依赖回执、长按有释放取消和键盘替代，装饰不替代状态。 |
| [夏夏的AI灵感：视觉风格](https://v.douyin.com/fAihfWOZxfg/) | 玻璃、拟物、极简、编辑排版、粗犷、包豪斯、像素等同时改变构图、字体与材质。强化已有视觉语言的结构差异；没有照搬插画，也没有把每个名称都宣称为已实现。 |
| [宋夏天Dazzle：大屏Skill](https://v.douyin.com/S9llAyhzQKU/) | 展示布局、图表、三维材质和地图的分工。吸收先判断数据与空间任务再选工具，不自动安装推荐 Skill，不把三维装饰视为数据准确性。 |
| [西瓜同学：Dashboard布局](https://v.douyin.com/Xnc9UFoJ0mA/) | 抽样看到主次模块、通栏分层、主区加侧栏、画布加浮动面板。整合到骨架选型指导；比例和间距按内容重算。 |
| [设计师PPM：界面配色](https://v.douyin.com/5ynRkNcXr8k/) | 按主要动作、文字、背景、分隔与错误分配颜色；前景/背景成对检查，暗色不能只把白底变黑。设置演示改用语义色，继续复用配色与对象分类色体系。 |
| [费纸张：设置页三步排版](https://v.douyin.com/65QyRlIq1W8/) | 名称/控件两端对齐，减少重复外框，分组标题与组间留白；注册表单仍采用上下排列。实现为 `UiSettingsSection` 和表单区组件演示；保存策略与失败恢复是本库补充。 |
| [设计师PPM：渐进式披露](https://v.douyin.com/Ou22ciPJ-i8/) | 导出格式、范围、记录数和主动作先展示；编码等低频选项再展开。按目标用户使用频率决定层级。写入 Skill；提醒频率随开关显示。 |
| [SpicyTater：后台菜单交互](https://v.douyin.com/ysJkkszbILY/) | 连续选中底块、就地子菜单、顶部分类面板、Dock、命令面板、真实未读数各有用途；快速切换、中文输入与真实状态不能丢。导航改为任务分组，相关边界进入 Skill。 |
| [设计师PPM：优秀UX的特征](https://v.douyin.com/Nxyet7mZV6w/) | 以实际任务检查用途、可找到、可信、可达、一致和恢复。抽样看到费用说明、可操作错误和备份恢复入口；不把十项口号变成机械评分。 |
| [海归程序员李工：可视化网格](https://v.douyin.com/Pzgvo6AFvJ8/) | 不同宽度的重排、连续调节与可用CSS。吸收到 `UiViewportFrame`：真实CSS视口、预设/连续宽度、方向切换与辅助网格；没有复制视频里的布局编辑器。 |
| [Auroral：不用AE的动效](https://v.douyin.com/NogQOdFtQ2A/) | 聚焦、镜头编排和3D环形相册，介绍 video-shotcraft。它主要是视频镜头资源；提炼先选场景和动作再实现的方法，未安装或复制其 Skill。 |

## 新一轮技巧与组织方式（2026-11-17）

| 来源 | 实际观察与融入位置 |
| --- | --- |
| [SpicyTater：后台菜单交互](https://v.douyin.com/ysJkkszbILY/) | 与上一批重复，复核已有六类导航经验。保持同一条规则，不重复制造案例。当前工坊以分组原生链接导航，手机用现有 Drawer；返回列表保留筛选、位置与焦点。 |
| [WaveHaze造浪所：组件库](https://v.douyin.com/MJQ8vf41GvM/) | 166秒视频分两段抽样至末尾，看到 Cult UI 的灵动岛、地球、棱纹玻璃、数字与文字效果，以及预览→安装→Usage→运行检查流程。核对 [Cult 官方介绍](https://www.cult-ui.com/docs)：它是 React 源码 registry。吸收按交互选组件、检查依赖与宿主的接入过程；不因演示好看引入整套运行时。未复制其源码，也未将 Pro 内容按开源处理。 |
| [SpicyTater：多语言按钮](https://v.douyin.com/rtmOBgZdiTo/) | 56秒视频抽样看到内容加内边距、操作组换行、全宽按钮增高，反对缩字硬塞和截断关键动作。整合进布局 Skill 与已有按钮演示；用真实德语、窄容器和大字号检查。文字长度变化与 [W3C 国际化说明](https://www.w3.org/International/articles/article-text-size/)交叉核对。 |
| [小石谈记：前端更优雅](https://v.douyin.com/JXfl5dmzFkg/) | 107秒视频抽样及关键规范画面：去掉重复标签、口号和无用解释，仍保留可访问名称与危险操作后果。工坊标题改成明确类别，案例详情按预览/接入分层，清理旧平台声明。综合规则写进布局 Skill；没有执行画面中的 AGENTS 指令，也没有照搬“所有说明都放 tooltip”的做法。 |
| [Astryx 官方](https://astryx.atmeta.com/)、[meta/astryx](https://github.com/meta/astryx)、[CLI](https://astryx.atmeta.com/docs/cli)、[Themes](https://astryx.atmeta.com/themes)、[Templates](https://astryx.atmeta.com/templates) | 用户新增视频引导检索，本轮直接核对官方资料，未将该视频标题当完整观看证据。官方站点为 React 19+/StyleX、Beta、MIT，官网组件数量已超过早期视频的150。吸收组件/主题/页面组合分层，以及人和 AI 共用文档与接口的组织方式；融入现有 registry 查询和案例 AI 接入说明。未导入 Astryx 代码、CLI、主题或图片，不宣称已经支持其组件。 |

0.6进一步按用户要求，将 [Astryx Themes](https://astryx.atmeta.com/themes) 和 [Components](https://astryx.atmeta.com/components) 的可见处理方式融入自有实现：素构视觉语言、`UiNumberInput`、`UiMetadataList`、`UiRadioGroup` 的 cards/segment 变体。官方 [NumberInput](https://astryx.atmeta.com/components/NumberInput) 的单位、边界、格式与状态实践，经本库的 Reka/原生语义实现。使用我们的 token、CSS、Vue 接口和示例，不引入 Astryx 源码或图片；React共享语言，尚无这批新增控件。同一组合在表单与设计组合器演示，不新建视频案例。

这些学习材料用于现有资产的改进，未按视频新增完整案例。视频画面留在私有学习区，公开仓库只保留来源与综合结论。

## 2026-12-01 协议、工具链与迁移配方吸收

| 来源 | 吸收内容与落位 | 使用边界 |
| --- | --- | --- |
| [`ag-ui-protocol/ag-ui`](https://github.com/ag-ui-protocol/ag-ui) | 在 `@ai-design-system/stream` 新增零依赖模块 `packages/stream/ag-ui.js`，导出 `AG_UI_EVENT_TYPES`、`parseAgUiEvent`、`openAgUiStream`、防原型污染的 `applyJsonPatch` 与 `createAgUiSession` | 严格区分传输 `connection` 与运行 `status`，缺 `RUN_FINISHED` / `RUN_ERROR` 的提前 EOF 标为 `unknown`，不自动重试 `POST`；线程持久化与取消权仍在服务端 |
| [`Seokwoooo/lucian-uxui`](https://github.com/Seokwoooo/lucian-uxui)（MIT） | 吸收其“按组件编号/名称直达 + 锁定交互结构并自动继承宿主主题色”的迁移工作流，在 `scripts/ui.mjs` 实现 `prompt` 子命令（含 `--raw`） | 后台管理端优先使用本库自有组件；独立营销/展示区块按需使用外部控件时须保留 MIT 单行归属注释并映射回宿主语义 token，不引入两套并存设计体系 |
| [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) | 作为配套前端现代 Web 平台底座规范使用，引导优先采用原生 HTML/CSS/浏览器能力 | 保持独立技能配合使用，不硬编码进组件包运行时 |

## 2026-12-01（v0.8.0）22 条视频经验全景复核与结构/跨端收敛

本轮核对完用户汇总的 23 条抖音参考（去重 1 条重复短链，实为 22 条独立内容），补充核验新近 4 条视频，并将此前仅写在文档边界中的交互与结构规范真正收敛进双框架代码、Token 与共享样式：

| 来源 | 新核验要点与本轮代码落位 | 使用边界 |
| --- | --- | --- |
| [北笙Ai：Uiverse / galaxy 开源组件库](https://v.douyin.com/p7N9bIrWX-k/) | 核验 MIT 协议的 `Uiverse.io / galaxy`（纯 CSS / Tailwind、按标签检索、自带悬停/加载微交互、即拷即用代码片段）；对应补强 `registry/usage.mjs` 的 16 种动效检索词典与工坊代码复制工作流 | 不整包引入其外部样式片段；只吸收其“按场景/标签直达与微交互即查即用”索引体验 |
| [费纸张：4 个调整让 UI 更有高级感](https://v.douyin.com/_gXaK2Luc6k/) | 提取结构几何四法则并在 `tokens.json` / `build-tokens.mjs` / `core.css` 代码化：固定图标容器档位（`icon-sm/md/lg/xl` = `16/24/32/40px`，`.ui-color-icon[data-size]`）、`4/8px` 间距网格（补齐 `space-5`/`space-10`）、同心圆角公式（`--ui-inner-radius: max(0px, calc(var(--ui-panel-radius) - var(--ui-inset)))`、`.ui-concentric` / `.ui-panel-inset`）与左对齐行内图标首行垂直居中（`.ui-media-list` / `.ui-media-row`） | 作为默认结构变量约束进入 Token 与 CSS 工具类，保留业务组件原有显式覆盖权 |
| [西瓜同学：第13集 高级审美 Dashboard](https://v.douyin.com/GnJ3E91_z5U/) | 拆解“弥散铺底 + 半透明/实体面板 + 1px 描边”三层分离与“UI 设计 Skill + 术语 Skill”双驱动；收敛入 `skills/ai-design-system/references/visual-language.md` 与 `scripts/ui.mjs` 的宿主自适应提示 | 非对称/大留白看板按信息优先级分配网格，不把装饰性大圆角强加于高密度数据表格 |
| [IV先生：480 网页控件（lucian-uxui-prompt）](https://v.douyin.com/PxG7KycTo9U/) | 提取“按分类选控件 → 检查宿主框架/样式/主题 → 继承宿主语义色与文案落位”三步迁移工作流，强化 `scripts/ui.mjs prompt` 输出约束 | 管理后台继续优先使用本库自有 Vue/React 组件，不并存两套设计系统 |
| 历史 18 条复核闭环（小刷AI全栈、设计师PPM、SpicyTater、林逸AIGC 等） | 新增跨框架 `UiPopconfirm`（补齐 `Tooltip → Toast → Alert → Popconfirm → Dialog/Drawer` 五级反馈阶梯）；在 `tokens` 与 `core.css` 落地 5 类语义运动曲线（`--ui-ease-in` / `-out` / `-in-out` / `-spring`）；双端 `UiButton` 新增 `block` 多语言自适应增高与 `holdDuration` 可取消长按确认；React 包补齐 `UiNumberInput`、`UiMetadataList`、`UiSettingsSection`、`UiTooltip`、`UiPopover`、`UiPopconfirm`（导出由 32 升至 38 个，Vue 升至 69 个） | 装饰性长按/弹簧反馈不替代后端真实确认与状态回执；Next.js/RN 仍待各自宿主实际验证 |

## 2026-12-02（v0.9.0）`refero-design` 工艺规范与 5 项设计参考工程化落地

- **`@ai-design-system/effects` 新增原创着色器**：在 `packages/effects/shaders.js` 与 `packages/effects/index.js` 新增原创 GLSL 片段着色器 `fluid`（域扭曲多层正弦波流体）与 `flutedGlass`（竖向柱面棱纹玻璃折射），均支持 `progress` 平滑过渡、`pointer` 焦点偏移、`prefers-reduced-motion` 自动暂停及 `packages/styles/effects.css` CSS 静态降级；未复制 Scroll Shaders 或 Scrolltide 的任何源码或商业模板。
- **双端对齐新增 `UiCtaBand` 与 `UiSiteFooter`**：依据 CTA Gallery 与 Footer Design 提炼的高转化信息层级与响应式结构，分别在 Vue（`@ai-design-system/ui/core`，增至 71 导出）与 React（`@ai-design-system/react/core`，增至 40 导出）新增 `UiCtaBand`（`split / centered / banner` × `plain / tinted / contrast`，高对比横幅自动反转按钮色阶）与 `UiSiteFooter`（`columns / minimal / wordmark`，外链自动附带 `noopener noreferrer`），全数使用自有语义 Token 实现。
- **`refero-design` 工艺底座与 `ui brief`**：在 `packages/styles/core.css` 落地 `text-wrap: balance`、正文 `65ch` `text-wrap: pretty`、`.ui-overline`、`.ui-tabular-nums` 及诚实媒体占位 `.ui-media-slot`；在 `scripts/ui.mjs` 新增 `npm run ui -- brief --framework <vue|react> --page <landing|admin|settings|ai|auth> [--design <name>] [--raw]` 生成 `DESIGN.md` 简报（含 Reference Lock、Decision Ledger、Token Role 规则与 Anti-AI-Slop 门禁）并强化 `prompt` 输出；同步更新工坊演示与便携技能 `skills/ai-design-system/`。

## 2026-12-02 网页风格规范、动态着色器与转化区块参考索引

以下 5 个外部参考站作为独立官网、落地页与新项目启动时的「前置审美与结构锚点」收录，与本库自有语义 Token 及组件分工配合，不将第三方付费模板或受限资产打入 `@ai-design-system/*` 公开包：

| 来源 | 定位与搭配方式 | 许可与工程边界 |
| --- | --- | --- |
| [Refero Styles](https://styles.refero.design/)（含 [`referodesign/refero_skill`](https://github.com/referodesign/refero_skill)） | 2000+ 套真实产品风格与机器可读 `DESIGN.md` 规范库；新开独立站点时可先提取目标风格的色彩角色、字阶与间距关系，再映射到本库语义 Token | 已全局安装 `refero-design`（commit `89174b8`，`~/.agents/skills/refero-design` 等多端共享）；仅吸收客观排版比例与色彩角色关系，具体组件实现与业务规范继续以本库及项目既定 owner 为准；不复制第三方商标、品牌插画或私有字体，不强制挂载远程 OAuth MCP |
| [Scrolltide](https://scrolltide.co/) | 电影级滚动叙事（Scrollytelling）、3D 场景与 AI 设计提示词库；用于高表现力品牌发布页的镜头节奏与滚动分镜参考 | 主力内容为商业订阅/买断许可（允许客户项目落地，禁止将原模板或提示词再分发为组件库）；管理端与高频工作台不引入滚动劫持 |
| [Scroll Shaders](https://scrollshaders.com/) | 11 种风格、117 款 WebGL / WebGPU 动态着色器背景（流体、渐变、粒子等）；为首屏背景材质与参数控制提供对照 | 商业订阅/买断资产严禁拷入本开源仓库再分发；本库自有背景继续使用原创 `UiBackdrop`，业务站按需接入时须支持 `prefers-reduced-motion` 与后台暂停渲染 |
| [CTA Gallery](https://cta.gallery/) | 注册按钮、购买定价页、订阅横幅等高转化 CTA 专项案例库；弥补管理端参考之外的营销行动收口编排空白 | 免费公开灵感目录；复用本库 `UiButton` / `UiCard` / 表单控件独立实现，计费与订阅状态以真实后端回执为准 |
| [Footer Design](https://footer.design/) | 多栏站点地图、超大品牌字标、订阅收口等高质量网页页脚灵感库；用于规范官网底部信息密度与移动端折叠层级 | 免费公开灵感目录；独立编写响应式布局与语义化 `<footer>` 导航，不搬运原站品牌图形 |

## 2026-12-02（v1.0.0）双端 Agent UI 套件、高频原语齐平与新核验技巧吸收

| 来源 | 核验要点与本轮代码落位 | 使用边界 |
| --- | --- | --- |
| [西瓜同学 Ep.24：5 种 App 和小程序底部导航](https://v.douyin.com/FzTv2ce1BT8/) | 核对视频抽样展示的极简深色、悬浮胶囊+中间主动作加号、分组式胶囊、极简滑动指示线与渐变展开次级菜单 5 种形态，结合原生 `env(safe-area-inset-bottom)` 与 44px 最小触控热区要求，在 Vue 与 React 双端新增 `UiBottomNav`（`minimal` / `floating` / `grouped` / `indicator` / `expandable`） | 仅负责底部导航空壳与交互反馈，不携带页面路由表与未读统计后端逻辑 |
| [王二讲Agent Ep.30：`GoogleChrome/modern-web-guidance`](https://v.douyin.com/9NhLkoonpAE/) | 核验 Chrome 官方 Apache-2.0 `modern-web-guidance`（覆盖 277 项特性与 209 种场景的 Baseline 兼容性指引），核实本机已全局安装；将其滚动穿透防护 `overscroll-behavior: contain`、原生 `<dialog>`/详情折叠 `<details>` 与现代 Baseline 边界补充至 `skills/ai-design-system/` 与 `agent.css` | 作为独立平台指南技能协同调用，不在库运行时注入浏览器垫片 |
| 自有产品落地需求（二呆智能体 / 内嵌式 AI / 问答式 AI + 后台刚需） | 新增双端 5 大 **Agent UI 套件**（`UiAgentShell` `standalone/embedded/qa`、`UiChatMessage`、`UiThinkingBlock`、`UiApprovalCard`、`UiCitationList`）、React 8 大核心原语零新增第三方依赖齐平（`UiToastProvider` + `useToast`、`UiAvatar`、`UiSeparator`、`UiCopyButton`、`UiSkeleton`、`UiProgress`、`UiDropdownMenu`、`UiCombobox`）、双端 `UiStatCard` / `UiFilterBar` / `UiDateRangePicker`，以及 `packages/styles/src/` 模块化拆分 + Tier-1 主力 6 套单语言 CSS 与 `ui sync` CLI | Agent 状态与审批授权回执均由宿主服务持有，组件不发起模型请求或执行高危动作 |

## 2026-12-02（v1.1.0）视觉语言 6 核心收敛、Agent 完整体、React 齐平 70 导出与自动发布

- **13 套视觉语言清晰收敛（6 核心主力 + 7 归档兼容）**：在 `composition.ts` 导出 `coreDesignIds/Choices`（`base` / `geist` / `astryx` / `carbon` / `atelier` / `glass`）与 `extendedDesignIds/Choices`（其余 7 套），工坊 `LanguagePicker.vue` 默认折叠归档 7 套并支持选中归档风格时自动展开持久化；`ui brief` 的 `ai` 页默认视觉方向切至 `geist`。
- **Agent UI 完整体 4 进阶组件与业务/React 齐平**：双端新增 `UiCodeBlock`、`UiSlashCommandMenu`、`UiAgentPlanBar`、`UiMessageFeedback`、`UiChartCard`、`UiKeyValueEditor`、`UiBulkActionBar`，双端 `UiEmptyState` 新增 5 种随主题变色的几何线性 SVG `illustration`；`tokens` 新增 `getChartPalette()` 自动适配明暗模式图表配色；`@ai-design-system/react` 再补齐 `UiAccordion`、`UiBreadcrumbs`、`UiCommand`、`UiTagsInput`、`UiFilePicker`、`UiAsyncState`（达到 **70 导出**，保持零新第三方运行时依赖）。
- **GitHub Releases 自动分发**：新增 [`.github/workflows/release.yml`](../.github/workflows/release.yml)，在推送 `v*` Tag 时自动执行 `check`、`pack:all`、`check:packages`、打包便携 Skill ZIP 并附带 6 个 `.tgz` 自动发布 Release。

## 2026-12-05（v1.7.0 增补）审美门禁 CLI、着色器与精工微交互原语、8 套零重复旗舰母版及现代工程规范

| 来源 | 核验要点与本轮代码落位 | 使用边界 |
| --- | --- | --- |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)，MIT | 吸收其 `gate.mjs` 确定性审美门禁思路，在 `scripts/ui.mjs` 实现 `npm run ui -- audit [targetPath] [--raw]`（拦截默认蓝紫硬编码 `#6366f1`/`#8b5cf6`、8 组空洞营销填充词、`font-weight: 900`/`font-black`、裸 `window.alert(` 与无 `requestAnimationFrame` 节流的 `scroll` 监听），并在 `doctor` 集成核心 CSS/JS 包体积预算门禁 | 自有正则与 AST 无关轻量扫描器实现，不打包外部规则引擎 |
| [paper-design/shaders](https://github.com/paper-design/shaders)，MIT | 吸收有序抖动与印刷网点着色器光场表达机制，在 `@ai-design-system/effects`、Vue 与 React 双端自研 `UiDitherCanvas`（WebGL2 Bayer 4×4/8×8 与半色调网点 + 无 WebGL2 自动降级 Canvas 2D）及 `UiProgressiveBlur`（多层指数阶梯渐进景深羽化遮罩） | 纯自有 GLSL 与 Canvas 2D 代码编写，不引入 `@paper-design/shaders` 运行时依赖或拷贝其 shader 源文件 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) & [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills)，MIT / Apache-2.0 | 吸收高转化母版精炼结构、同心圆角变形浮层、滚轮数字跳字、阻尼旋钮与中段逐词聚光揭示机制，双端新增 `UiMorphPopover`、`UiSlotCounter`、`UiRotaryDial`、`UiTaglineReveal`，并输出 W3C DTCG 标准 `packages/tokens/dtcg.tokens.json` | 仅提取交互与排版机制，全部组件与样式在自有架构内独立实现，不复制原仓库页面源码或品牌素材 |
| [KitesMotion · 36 Polished UI Moments](https://kitesmotion.com/a/a-board-of-36-polished-ui-moments-978615) | 吸收微交互板物理回弹与状态韵律规律，双端新增 `UiPullCordSwitch`（拉绳弹性开关）、`UiElasticSlider`（微鼓胀越界回弹滑块）与 `UiWaveLoader`（5 形态 compositor 加载器 + WCAG 2.2.2 暂停控制），总导出增至 **433 = 225 Vue + 208 React**，并在工坊新增微交互展板 | 全自有 Vue/React/CSS 实现，不引用站内成员源码或 Framer Motion 运行时 |
| [google-labs-code/design.md](https://github.com/google-labs-code/design.md) & [stitch-skills](https://github.com/google-labs-code/stitch-skills)，Apache-2.0 | 升级仓根 `DESIGN.md` 增加标准 YAML frontmatter 令牌头；在 [stitch-and-design-md.md](../skills/ai-design-system/references/stitch-and-design-md.md) 吸收 `/extract-design-md` 5 维反向抽离、`/enhance-prompt` 4 步扩写及 Atmospheric Glass 双层 `blur(20px)/blur(40px)` 规则 | 规范格式与方法论沉淀，不引入 Stitch 外部构建依赖 |
| [google-gemini/demolab · gemini-frontend-design](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design) & [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) & [a11y-debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp) | 消除工坊冗余 `eyebrow` / 大白页头 / 两侧空灰边（全宽工作台密度），在 `scripts/ui.mjs` 加入 `css-transition-all` 拦截规则；新增 `startSafeViewTransition`（含无障碍焦点路由）、`.ui-scroll-reveal`（`@supports` 原生滚动驱动动画），以及 Playwright 自动化 `tests/a11y-audit.spec.ts` | 纯 Web 平台标准与轻量门禁，遵守 `prefers-reduced-motion` 与渐进增强边界 |

## 完整页面案例（12 套整页工坊样板：8 套旗舰母版 + 4 套扩展样板）

完整案例是独立于核心消费包的工坊展示资产（维护于 `apps/catalog/src/cases/design-cases.ts`）：`v1.7.0` 先根据 `awesome-design-md` 固定修订中的品牌设计关系分析，将早期的 16 个演示页面去重提纯为 **8 套零重复经典旗舰母版**（`apple` 霜降光学画廊、`stripe` 织光商业转化、`vercel` 墨界部署与网关中枢、`linear` 静序敏捷协作工作台、`astryx` 素构精密光学选配台、`kinetic` 光域着色器先锋画报、`claude` 纸语 Agent 思考伙伴、`ibm` 格构算力与数据总控）；后续随 12 套视觉语言补齐又新增 **4 套扩展行业样板**（`brutal-drop` 波普潮玩发售与交互沙盒、`nexus-command` 玄枢商业运营与对账指挥台、`ios-spatial` 液态流体媒体控制台、`material-flow` 彩阶团队发布审阅室），合计 **12 套可交互整页工坊样板**，横跨「产品展示 / 工作空间 / 内容与消费 / AI 与数据」四大场景。营销与产品关系被转译到对应任务，不宣称还原品牌真实产品，每项均保留参考链接、视口仿真与接入代码。

## 2026-12-07（v1.14.0）Glisse 液态光学物理、8 像素级视觉词与全尺寸自适应

| 来源 | 核验要点与本轮代码落位 | 使用边界 |
| --- | --- | --- |
| [0kzh/glisse](https://github.com/0kzh/glisse)，MIT | 学习其圆弧凸面折射公式、二阶阻尼弹簧解析解与双档按压橡皮筋交互思路，在 `@ai-design-system/effects` 自有实现 `computeLiquidBevelProfile` / `buildLiquidLensDataUrl`（24 项 LRU 缓存）、`stepAnalyticSpring` / `createAnalyticSpring`（欠阻尼/临界/过阻尼三态）与 `attachLiquidPress`（鼠标/触控分层阻尼）；升级 Vue `UiLens`/`UiSurface` 与 React `UiSurface`（新增 SSR-safe `.ui-lens` + `interactive`），增强 `.ui-lens::after` 双角反射高光，并在 `core-base.css` 新增 `.ui-scroll-fade-bar` | 纯自有 ES/TS/CSS 实现，不安装任何第三方运行包、不拷贝源仓库文件；严守 4 条液态玻璃纪律（仅限浮动控制面，不覆盖大面积正文、长表格或低对比背景） |
| 抖音 `@小小欧`（《换成这8个词》像素级视觉表达） | 提取 8 个可执行视觉约束：字阶比 `3.8x`（`.ui-display-metric`）、负空间（`.ui-breath-stack` / `.ui-breath-pad`）、用块不用框（`.ui-surface-block` 零描边明度分区）、克制色域（92% 中性 + 单强调色）、等宽数字（`tabular-nums`）、光学对齐（`.ui-optical-play` `+2px` / `.ui-optical-icon` `-1.5px`）、状态完整零挤偏（`.ui-lock-inline` 锁宽）及缓动曲线（`<=200ms var(--ui-ease-out)`）；在 `ui optimize` 落地 `linear-ui-transition` 检测与 `--fix` 确定性重写，在 `ui brief` 内嵌分场景视觉词搭配矩阵 | 只将真实结构排版约束抽象为工具类与门禁规则，跳过进度条/跑马灯/旋转加载器连续动画避免误伤 |
| 多终端全尺寸响应式体系 | 在 `tokens.json` 新增 `container-max` / `fluid-gutter` / `fluid-gap` 及顶级 `breakpoints`（`xs` 360px ~ `2xl` 1536px）与 `containers`（`compact` ~ `max-prose`）并导出至 DTCG；在 `runtime.js` 导出 `BREAKPOINTS`、`CONTAINERS` 与 5 档视口分级 `resolveViewportProfile(width)`；在 `core-base.css` 新增 `@container ui-adaptive`（`.ui-adaptive-container` / `.ui-adaptive-grid` / `.ui-adaptive-split` / `.ui-adaptive-bar`）并加固 `UiVoicePicker`/`UiVoiceCallBar`/`UiCanvasToolbar` 窄屏表现；MCP `design_tokens` 新增 `viewportWidth` 入参 | CSS 原语与 `resolveViewportProfile` 为纯布局数据与容器规则，不强行覆盖消费者既定顶层栅格体系 |

## 2026-12-20（v1.24.0）7 大外部产品与动效参考核查（含 `Arc UI / uiarc.dev`）及现成组件直用台账

围绕“把微交互丝滑度、产品触感与 AI-Native 分发沉入既有核心原语，绝不盲目堆砌平行新频道或低复用玩具组件”的工程纪律，本轮完整核查 `Arc UI (uiarc.dev)` 等 7 大外部参考源，建立许可红线与原生组件直用映射表：

### 1. 7 大参考源定位、技术栈与许可红线

| 参考源 | 官网与源码仓库 | 技术栈 | 许可与免费/付费分层 | 本库吸收与合规边界 |
| --- | --- | --- | --- | --- |
| **Arc UI** | [uiarc.dev](https://uiarc.dev/) · [kuratlielia/uiarc](https://github.com/kuratlielia/uiarc)（Elia Kuratli） | React + CSS Modules + 语义 CSS 变量 + Motion（shadcn `@uiarc`） | **Free 层（125 组件 + 22 Blocks）为 MIT**；**Arc Pro 层（145 组件 + 132 Blocks，`@uiarc-pro` 鉴权）为商业专有许可**（禁止将 Pro 源码作为组件库/模板转售或逆向复刻） | 吸收三项精髓：① **AI-Native 分发**（根与站点 `/llms.txt` + `ui show --markdown` / MCP `design://component/<name>` 单组件纯净 Markdown 规格）；② **Stage-first 舞台与无眉标紧凑文案**；③ **清脆产品物理与无障碍细节**（`0.97` 按压回弹、`@media (hover: hover)` 悬停隔离、`aria-busy` 保焦点、禁用态保边框）。零 `motion` 依赖、零 Pro 源码搬运 |
| **Aceternity UI** | [ui.aceternity.com](https://ui.aceternity.com/) | React + Tailwind + Motion | 免费公开组件片段 + **Aceternity Pro** 商业订阅/买断（非无限制开源组件库许可） | 只吸收 Spotlight 光斑、Focus Cards 景深主次聚焦与 3D 微倾机制，自有 Vue/React/CSS 独立实现，严禁搬运 Pro 模板 |
| **Motion Primitives** | [motion-primitives.com](https://motion-primitives.com/) · [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) | React + Tailwind + Motion | 核心仓库 **MIT** + 付费 **Motion Primitives Pro** 区块 | 吸收文字揭示、变形浮层（Morphing Popover/Dialog）、滑动指示器与数值滚动的阻尼节奏，零 Motion 运行时依赖自研 |
| **React Bits** | [reactbits.dev](https://reactbits.dev/) · [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | React + Tailwind / CSS / WebGL | 免费层为 **MIT + Commons Clause**（允许商业/个人应用使用，**严禁作为组件库/模板再分发**）+ 付费 **React Bits Pro** | **严禁拷贝任何源码进入 `@ai-design-system/*`**；仅对照轻量 GPU 文本解码/揭示、光标表面微光与有序抖动画布交互体验 |
| **Cult UI** | [cult-ui.com](https://cult-ui.com/) · [nolly-studio/cult-ui](https://github.com/nolly-studio/cult-ui) | React + Tailwind + Motion（shadcn registry） | 免费组件 **MIT** + 付费 **Cult Pro** 模板 | 吸收 Dynamic Island 多态胶囊展开、折角便签与悬浮 Dock 的弹性形变关系，独立实现双端 `UiDynamicIsland` / `UiFoldedNote` |
| **Animate UI** | [animate-ui.com](https://animate-ui.com/) · [imskyleen/animate-ui](https://github.com/imskyleen/animate-ui) | React + Tailwind + Motion + shadcn CLI | **MIT + Commons Clause**（允许应用集成，**严禁将组件或组件库本身作为竞品出售或再分发**） | **严禁拷贝任何源码进入 `@ai-design-system/*`**；仅借鉴滑动共享高亮背景（sliding highlight）与状态图标微变形（复制打勾/展开箭头/明暗切换）阻尼手感，注入既有 `core` 原语 |
| **Libraries.dev** | [libraries.dev](https://libraries.dev/)（短链 `t.co/Hvfx5GRBHx` 实跳目标）· [Jakubantalik/Libraries.dev](https://github.com/Jakubantalik/Libraries.dev) | React / SwiftUI / React Native 动效库与端侧 ML 模型策展索引（Copy-prompt for Agents） | 索引目录仓本身为 **MIT**；所收录的各独立动效库/模型遵循各自上游协议（MIT / Apache-2.0 / 商业） | 对照流光描边、AI 思考指示、语音声波可视化、液态折射与独立 CSS `translate` 磁吸追踪合成手法；自有项目直接调用下方本库现成组件，无需外装零散依赖 |
| **Gelatin UI** | [gelatinui.com](https://gelatinui.com/) | React + Tailwind + shadcn/ui + HTTP MCP / Agent Skill / `llms.txt` | **Free（689 项）为 MIT + Commons Clause v1.0**（禁打包为 UI 库/模板/脚手架）；**Pro（\$79/席 买断）禁公开入开源仓、禁入组件库/AI 应用生成器、且明确禁止用于训练/微调/评测 AI 模型** | **与 `React Bits` / `Animate UI` 同级隔离，严禁拷贝任何源码进入 `@ai-design-system/*`**；仅作私有独立终端参考及对照其面向 Agent 的 `llms.txt` / MCP 分发工程 |
| **Godly / Fontshare / Realtime Colors** | [godly.website](https://godly.website/) · [fontshare.com](https://www.fontshare.com/) · [realtimecolors.com](https://www.realtimecolors.com/) | 独立外部设计灵感画廊、专业字体服务与实时配色试穿器 | `Godly` / `Realtime Colors` 免费使用（收录站点版权归原作者）；`Fontshare` 100% 免费商用但分 **SIL OFL** 与 **ITF FFL**（禁止二次分发字体文件） | 仅作立项前期视觉灵感、英文展示字体补充（入开源包前须核验属 OFL）与色板对比度试穿辅助，不引入运行时依赖 |
| **CSS Design Awards (CSSDA)** | [cssdesignawards.com](https://www.cssdesignawards.com/) | 国际 Web 设计与交互奖项库（200+ 国际评审团 `JPANEL`，2009–2026） | 免费公开浏览获奖案例、评分与标签（收录站点版权归各自工作室/作者）；严禁复刻获奖站私有资产与品牌视觉 | 与 `Godly` 组成双外部视觉标杆库：按 **UI / UX / Innovation** 三维量化打分（WOTD 评审均分一般 `> 8.10`，Special Kudos `> 6.0`）及 21 类风格/技术标签、19 行业、13 色系做交互与微动效评审参照 |

### 5. 2026-12-24（`v1.30.0`）桌面端 Islands 工作台母版与侧栏运行状态胶囊（净室吸收）

- **原生级桌面工作台母版（方法论参考 `daedlock/hyperbox`，GPL-3.0 严格零源码拷贝、100% 净室 MIT 自研）**：提炼现代原生桌面客户端的核心工程质感——4 阶中性明度表面阶梯（`shell` → `island` → `subtle` → `raised`）、`islands / classic / inverted` 三态工作区布局、`13px` 桌面密度与 `34px` 单行列表、`2px` 左侧垂直聚焦条、无糊紧凑 `Ctrl+K` 指令面板（`440px` / `11vh` / 独立拆分 `<kbd>` 键帽 / 底部 `mask-image` 渐隐）、`system / full / reduced` 三态动效开关与防浏览器泄漏守卫（`installDesktopNativeGuards`），以及用于宿主窗口防闪烁的 `resolveDesktopHostBackground()`。

### 6. 2026-12-24（`v1.35.0`）精工输入六件套与触感物理吸收（`komako-workshop/stringers`）

- **触感硬件级输入六件套（方法论参考 [`komako-workshop/stringers`](https://github.com/komako-workshop/stringers) MIT 60fps 动效库与 `craft-floor.md` 工艺底线，100% Web CSS/Vue/React 原生令牌自研）**：
  - **`UiSwitch`（Toggle 开关）**：凹槽机械轨道 + 内嵌 `I / ○` 微蚀刻态 + 陶瓷高光旋钮 + 按压液态拉伸回弹（`sm / md / lg`）。
  - **`UiSegmentedControl`（分段选择）**：深切凹槽底座 + `ResizeObserver` 实测 GPU 弹簧滑块（`.ui-seg-thumb`）+ 相邻态智能隐显分隔细线 + Roving 键盘焦点。
  - **`UiSlider` & `UiRangeSlider`（范围滑块）**：精工凹槽轨 + 实时随区间点亮的精密刻度尺（参考 `spring-numeric-scale-slider`）+ 拖动手柄顶部的反色悬浮读数气泡；React 端 `UiRangeSlider` 彻底淘汰双原生 `<input type="range">`，升级为单轨双柄指针捕获自定义滑块。
  - **`UiNumberInput`（Stepper 步进器）**：机械质感底座 + 矢量 `−/+` 按压阻尼键 + 方向感知弹性数字跃动（参考 `elastic-quantity-stepper`）。
  - **`UiTagsInput`（标签输入）**：顶部实时 `N / max` 容量胶囊 + 弹簧入场芯片 + Backspace 二段预武装防误删 + 越界轻抖动。
  - **`UiPinInput`（OTP 验证码格子，补齐 React 双端齐平）**：独立陶瓷数字格 + `3 — 3` / `4 — 4` 自动分组短横 + 聚焦呼吸光标 + 填满后左至右交错完成波纹（参考 `soft-violet-keypad-pulse`）。
- **高频十件套 10/10 原生双端齐平对照（零外部重依赖，参考 `@awe0_io` 10 库清单，新增双端 `UiCarousel` 补齐最后缺口）**：
  - `sonner` → `UiToastProvider` · `cmdk` → `UiCommand`/`UiSearchField` · `input-otp` → `UiPinInput` · `number-flow` → `UiRollingNumber`/`UiSlotCounter`/`UiNumberInput` · `embla-carousel` → `UiCarousel` · `dnd-kit` → `UiSortableList`/`UiFlipGroup` · `react-day-picker` → `UiDateRangePicker` · `react-dropzone` → `UiFilePicker` · `TanStack Table` → `UiDataTable`/`useTableColumns` · `floating-ui` → `UiTooltip`/`UiPopover`/`UiPopconfirm`。
- **侧栏运行状态胶囊与三档自治模式（参考 `yushui2022/Moltskin-Browser`，MIT）**：在 Vue 与 React `/core` 双端新增 **`UiDesktopShell`** 与 **`UiRuntimeStatusPill`**（总导出增至 **523 = 270 Vue + 253 React**），为 AI 桌面客户端提供不污染主画布的侧栏遥测胶囊、三档自治开关（`审批 / 自动 / 专注`）与琥珀色审批拦截条（`.ui-desktop-approval-bar`），并升级 `UiCommand` 支持 `variant="desktop"`。

### 4. 2026-12-21（`v1.29.0`）静奢 10 组色阶、长虹折射与发布流水线变形卡吸收

- **10 组静奢 4 阶高级渐变（参考 `@guanmo_ai` `QUIET LUXURY` 色彩研究）**：提炼同色相低饱和 4 阶梯度（微色温瓷底 → 柔雾中浅 → 克制主调 → 有色相深醇压底），在 `@ai-design-system/tokens` 新增 `quiet-luxury.js`（导出 `QUIET_LUXURY_PALETTES` 全部 10 组色板、`getQuietLuxuryPalette`、`buildQuietLuxuryGradient` 与 `toQuietLuxuryCssVars`），并在 `@ai-design-system/styles/effects.css` 补入 `.ui-ribbed-refraction` 竖向长虹折射扫光与 `.ui-quiet-luxury-card`，零外部依赖。
- **发布流水线微交互卡（参考 `@guanmo_ai` 转发 `Akash` `Release v2.9.0` 交互结构）**：在 Vue 与 React `/core` 双端新增 **`UiReleasePipelineCard`**（总导出增至 **519 = 268 Vue + 251 React**），融合多阶段耗时步进、顶栏状态胶囊变形（`Step X/N` → `Released`）、`grid-template-rows` 零抖动详情展开、环境分段切换与底部按钮变形（`Cancel` → `Reset`），全部为自有 MIT 独立实现。

### 3. 反 AI 味微排版与 3D 闭环验收门禁增补（2026-12-20）

- **审美门禁上移（`scripts/lib/ui-engine.mjs`）**：将 `black-font-weight` 扩展覆盖 `font-weight: 800/900` 与 `font-extrabold/font-black`，`ui optimize --fix` 默认收口至克制 **`600 / font-semibold`**（400/500/600 字重体系）；将 `hardcoded-indigo-violet` 扩展覆盖默认 Tailwind 紫蓝渐变类（`from/via/to/bg-{indigo,violet,purple}-{400..600}`）；在 `ui optimize` 新增 `decorative-ui-glyphs` 低优提醒，排查模板中的装饰性中圆点（`•`）、按钮尾箭头（`→`）与 UI 装饰 Emoji。
- **3D 闭环校验契约（`packages/effects/studio-3d.js`）**：新增零依赖 `STUDIO_3D_QA_GATES` 与 `validateStudio3DMetrics()`，将“先查场景数据 → 锁定参考与 `parts.json` → 单部件渲染自审 → 变更前备份”及面数/贴图/体积/DrawCall/FPS 预算结构化进 `@ai-design-system/effects`。
- **自有产品实战资产回流（`image-sub2api-studio` & `craft-workshop`）**：将维护者自有图像创作工坊的 `computeWordDiff`（`@ai-design-system/effects`）与 `UiCritiqueCard`（AI 审片/提示词词级 Diff 诊断卡），以及联合创意工坊的 `UiPreviewBanner`（实时试穿/沙盒预览确认条）与 `UiThemeTokenEditor`（可视化语义令牌调色台与对比度沙箱）双端齐平收入 `/ai` 层，供全家族新旧项目直接复用（总导出增至 **489 = 253 Vue + 236 React**）。
- **可折叠拖拽双栏壳、侧边面板概览与 Cult-UI 交互范式净室沉淀（v1.31.0，2026-12-24）**：升级 `UiDesktopShell` 支持左右独立折叠与自由拖拽调宽，并在 Vue / React 双端新增 `UiPaneResizer`、`UiAutonomySwitch`、`UiSidePanelOverview`（右上角概览菜单 + 半实心面板切换）、`UiDirectionTabs`（方向感知弹簧页签）、`UiFamilyDrawer`（移动端多视图自适应抽屉）与 `/ai` 层 **`UiChoicePoll`**（对话内单/多选决策投票卡），全数自有零依赖实现（总导出增至 **535 = 276 Vue + 259 React**）。

### 2. 7 大外部参考 ↔ `Craft UI` 现成组件直用映射表

需要实现以下产品触感、动效或微交互时，**直接调用本库已验证的 Vue / React 现成导出与运行时工具**，无需新建平行组件或安装外部 Motion 依赖：

| 目标动效 / 微交互诉求 | 外部常见叫法（对应参考源） | 本库直用 `Ui*` 组件 / 工具函数（Vue & React） | 场景克制边界（后台高频区 vs 官网/封面区） |
| --- | --- | --- | --- |
| **清脆产品控件、长按确认与可撤销 Toast** | Button / Action Swap / Hold to Confirm / Undo Toast / Confirm Popover（`Arc UI`） | `UiButton`（`holdDuration`）、`UiActionFeedbackButton`、`UiToastProvider`（`undo` + 悬停暂停进度线 + `⌘Z`）、`UiPopconfirm`、`UiSwitch`、`UiSettingsSection` | **后台高频区主力**：常规可逆操作一律用 `UiToastProvider` 乐观撤销，不可逆高危用 `UiPopconfirm` / `holdDuration` |
| **滑动共享高亮页签 / 分段胶囊** | Sliding Highlight / Animated Tabs / Segmented Control（`Arc UI`、`Animate UI`、`Motion Primitives`） | `UiTabs`（默认开启 `elastic` 双弹簧 `trackDualSpringIndicator` + `variant="segment"`）、`UiRadioGroup`（`variant="segment"`）、`UiBottomNav` | **后台高频区可用**：纯 GPU `transform: scaleX/translateX` 驱动，零布局重排，适合导航切换与视图筛选 |
| **状态图标微变形与四问闭环按钮** | Copy Check / Stateful Morph Icon Button（`Animate UI`、`Aceternity`） | `UiCopyButton`、`UiActionFeedbackButton`（`send`/`download`/`toggle`）、`UiBookmarkToggle`、`UiNotificationBell`、`withThemeTransition()` | **后台高频区推荐**：微反馈控制在 `120–200ms`，成功态必须由真实业务回执驱动 |
| **同心圆角变形浮层与灵动胶囊** | Morphing Popover / Dynamic Island / Floating Dock（`Motion Primitives`、`Cult UI`） | `UiMorphPopover`、`UiDynamicIsland`（五态弹簧展开）、`UiLiquidGlassDock` | `UiMorphPopover` 可用于工作台快捷创建；`UiDynamicIsland` / `UiLiquidGlassDock` 限媒体控制、伴侣状态条或产品展厅 |
| **指针聚光卡片、流光描边与 3D 磁吸微倾** | Card Spotlight / Animated Border / Magnet Tracking（`Aceternity`、`React Bits`、`Libraries.dev`） | `UiSpotlight`、`UiGlowBorder`、`UiMotionSurface`（`tilt`/`magnetic`/`reveal`）、`UiMagneticField`、`UiFocusCards` | **仅限登录入口、重点套餐卡或品牌首屏**：常规 CRUD 表格、长表单与密集设置页严禁叠加流光边框或卡片倾斜 |
| **文本逐词聚光、模糊揭示与字符解码** | Text Generate / Blur Reveal / Decrypted Text / Word Switch（`React Bits`、`Motion Primitives`、`Aceternity`） | `UiTaglineReveal`、`UiTextReveal`（`fade`/`rise`/`blur`）、`UiTextScramble`、`UiWordSwitch` | **仅限官网 Hero 标语与章节导语**：严禁用于金额、告警错误、医疗指标或实时日志正文 |
| **十进制滚轮跳字与可中断数值插值** | Sliding Number / Counter / Elastic Slider（`Motion Primitives`、`React Bits`） | `UiSlotCounter`、`UiNumberTicker`（配 `tabular-nums`）、`UiElasticSlider`、`UiPullCordSwitch` | 滚轮/插值适合大屏核心 KPI 摘要（高频刷新账表直接用静态 `tabular-nums`）；弹性滑条与拉绳限独立创作工具或沙盒 |
| **AI 思考脉冲、实时语音声波球与流式轨道** | Thinking Indicator / Voice Visualizer / Signal Orbit（`Libraries.dev`、`Cult UI`） | `UiThinkingBlock`、`UiPresenceOrb`、`UiVoiceWaveBar`、`UiVoiceCallBar`、`UiWaveLoader`、`UiSignalOrbit` | **AI 会话与实时语音专属**：离屏、后台标签页与 `prefers-reduced-motion: reduce` 下自动零空转静止 |

## 2027-01-02（`v27.102.1`）第 10 条信息架构铁律、`UiStatCard` 四级槽位与 `unslop-dashboard`（MIT）机制吸收

| 来源 | 核验要点与本轮代码落位 | 使用边界 |
| --- | --- | --- |
| 全家族业务控制台实战复盘（`tomodesk` / `ohlao-ops` / `ohlao-sub2api` / `nisoo` / `SmartXAi`） | 升级 `DESIGN.md`、`ai-design-system` Skill、`ui brief`（`INTERACTION_STANDARDS` 扩至 10 条）与 `ui audit` 三项机检规则（`middot-metadata-soup`、`bare-copy-filler`、`decorative-english-status-in-zh`），固化「主指标眉标绑定 + L1–L4 四级重力 + 三态数值诚实（`0 ≠ — ≠ 失败`）+ 异常穿透降噪 + 7 类数值语义视觉编码 + 标签/徽章分家纪律（单卡彩色胶囊 `<=2`、正常态静默）」 | 静态正则严格守住零误报边界（放行 `中文 · 14px`、TS 类型与 `PRO`/`MCP` 专名），结构化防呆直接沉入双端 `UiStatCard` |
| [`yasirnoori/unslop-dashboard`](https://github.com/yasirnoori/unslop-dashboard)（★1,403，MIT） | 净室吸收其 6 条高杠杆工程机制：① 改版前数据保真盘点契约（严禁篡改数值或造假图填格）；② `Space → Color → Icons → Type → Charts` 五层施工序与眯眼测试（克制 `18/600` 页标题、中性强墨大数字）；③ 只读状态徽章小圆角防误点与侧栏纯灰裸计数；④ Searchable-ID 留存法则；⑤ 无真实时序禁画假图与焦点区间着色；⑥ 零依赖点阵活跃微图与竖线峰值刻度图直接沉淀为双端 `UiStatCard` 原生 `sparkVariant="area" \| "dots" \| "ticks"` + `sparkFocusRange` + `sparkNote` | 仅吸收方法论与极简 SVG 数学机制，**不引入其硬编码单皮肤 CSS 或外部依赖**，100% 绑定 Craft UI `--ui-*` 语义令牌与 12 套视觉语言 |
| **液态玻璃凸弧折射、景深羽化与有序抖动着色器** | Liquid Glass / Metal / Progressive Blur / Dither Shader（`Libraries.dev`、`React Bits`） | `UiSurface`（`material="liquid"` + `lensDepth`/`lensBend`/`lensDispersion`）、`UiProgressiveBlur`、`UiDitherCanvas`、`UiBackdrop` | **第三级实验室按需点选**：液态折射仅用于悬浮导航/短胶囊控件，全屏着色器仅用于独立品牌封面页 |

## 分发边界

自有代码与本仓库新写 skill 使用根目录 MIT。Magic UI 改编保留 MIT notice。Vue、React、Reka、Lucide 以及 Fontsource 依赖保留各自声明。字体使用 SIL OFL；分发构建后的字体时仍需保留许可，见 packages/ui/THIRD_PARTY_NOTICES.md。静态站构建自动附带八个字体包的实际版权/OFL全文，可从[在线许可页](https://ohlao.github.io/CraftUI/licenses/)查阅。

不包含商标、官方私有字体、付费模板、内部业务数据或用户提供的私有视频。任何后续直接改编，需记录实际文件、版本、许可及修改范围。
