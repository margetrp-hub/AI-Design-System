# ops 成果同步方案（2026-12-24）

> 来源：ohlao-ops UI 质感升级（PR #50）一轮实测结论。原则（用户定）：**在设计库层修，不逐项目改**；原型是设计语言不是功能；玻璃只上控件。

## 同步清单与优先级

| # | 项 | 内容 | 优先级 | 状态 |
| --- | --- | --- | --- | --- |
| 1 | 硬编码清理 | 颜色/间距/圆角/阴影/字号/时长全类 tokens 化 + gate | P0 | 已执行（见清理结果） |
| 2 | 玻璃纪律 | 玻璃只上控件（胶囊/圆钮/Tabs），面板/卡片/侧栏不透明实底+边缘高光；整行/整卡染色悬停禁用 | P0 | 规范入本文 + liquid-glass.css 收窄选择器 |
| 3 | 弹窗中性不透明 | dialog/menu/popover/tooltip/command 中性不透明底、遮罩加深、muted 对比拉满，去品牌染色 | P0 | tokens `--ui-overlay-*` |
| 4 | 悬停玻璃语言 | hover=透光/高光跟随/轻抬升/按压形变，不整行染色；selected=玻璃底+细边；focus 环统一 | P0 | `--ui-state-*` tokens |
| 5 | 底色三版 | A 中性暖灰 / B 冷灰去蓝 / C 氛围渐变（mesh+噪点），深色对应 | P1 | `data-ui-base` 主题轴 |
| 6 | 胶囊顶栏 | 顶栏浮起 999px 玻璃胶囊，工具钮独立圆钮，滚动加深，reduced-transparency 回实底 | P1 | UiTopbar variant |
| 7 | 九 moves + 动效倍率 | Stretch/Glide/Unfold/Cascade/Roll/Draw/Press/Direction/Height 分类；`--ui-motion-speed` 倍率 + flourish 强度 + calm 档（1.35× 无弹跳，仪表盘默认） | P1 | tokens + micro-interactions 文档 |
| 8 | AI Elements pattern | PromptInput/Message/Trace/Confirmation/Subagent/Queue 双端标准件（抄形态不抄依赖，MIT 留声明） | P1 | 新组件批 |
| 9 | UiTiltCard | 3–5° 倾斜+glare 0.12–0.18，仅 pointer:fine，reduced-motion 关；只上登录/KPI/角色卡 | P2 | 新组件 |
| 10 | UiAmbientBackground | mesh/grain 氛围层（CSS 先行，Paper Shaders 可选试点，Apache-2.0 保留 NOTICE）；一页一个、慢速低饱和、运营台内部不用 | P2 | 新组件 |
| 11 | React Aria 行为规范 | 焦点四件套/roving tabindex/typeahead/press 归一/拖拽落点/live region 作 a11y 验收标尺；不引依赖、不做双端底座 | P1 | docs/a11y 规范 |
| 12 | 数字滚动纪律 | 入场一次+增量滚动，只闪方向徽章不整串染色 | P2 | UiNumberTicker 规范 |

不做：整套引入 bilalgursen 玻璃引擎（React-only+beta SDK，ops 试点可选、默认关）、React Aria 底座、shadcn 依赖进产品、Sandpack 进运行时、Mose 代码复刻（许可未明）。

## 硬编码清理计划

工具：`scripts/audit-hardcoded.mjs`（全类）+ 既有 `scripts/audit-colors.mjs`（状态色异版门禁）。口径：扫描 `packages/styles/src`、`packages/ui/src`、`packages/react/src`、`packages/effects`；定义层（token/主题定义文件 + 自定义属性定义）与使用层分开计，gate 只卡使用层，预算只降不升（ratchet）。

### 基线（2026-12-24 清理前实测，使用层）

| 类别 | 总数 | 使用层 | 主要字面值 |
| --- | ---: | ---: | --- |
| color | 340 | 123 | `#ffffff`×26、`#0e63e5`×13、`#dedfe4`×10 |
| spacing | 1289 | 660 | 8px×236、10px×194、6px×175、12px×138 |
| radius | 253 | 109 | 999px×91、2px×27、4px×20 |
| shadow | 93 | 32 | focus 环 color-mix、简单投影 |
| fontSize | 346 | 144 | 12px×73、11px×57、11.5px×34 |
| duration | 193 | 93 | 220ms×17、110ms×13、140ms×12 |

（color 口径与 audit-colors 不同：本脚本剔除自定义属性定义跨度，故总数低于其 492；状态色异版仍以 audit-colors 为准，已清零。）

### 清理动作

1. **补 token 阶梯**（tokens.json base）：间距半步 `space-05/15/25/35`（2/6/10/14px）；圆角 `radius-bar/sm/md/lg/xl/pill`；字号 `font-micro/small/lead/subtitle`（11/13/15/16px）；时长 `dur-instant/quick/slow`（90/140/380ms）；状态/浮层 `--ui-state-*`、`--ui-overlay-*`。
2. **codemod 精确映射**：使用层声明值中与 token 等值的字面量替换为 `var(--ui-*)`（间距/圆角/字号/时长/简单阴影/表面色），不改变视觉；半字号（11.5/12.5/13.5px）、图标语义动画时长（380–560ms 部件级）、focus 环 color-mix、艺术调色板为登记例外，留在预算内。
3. **gate**：`tests/hardcoded.test.mjs` 跑 `audit-hardcoded --check`，预算按清理后实测下调锁定；新增硬编码超预算即红。
4. **生成物同步**：`build:tokens` + `build:styles` 重新生成，`npm run check` 全过。

### 例外登记

- 艺术调色板/effects 默认值、二维码固定高对比、窗口红绿灯：见 `docs/hardcoded-colors-audit.md`。
- 图标部件级语义动画时长：每图标独立时序是设计本身，不收进统一时长 token；统一的是缓动与倍率轴（#7）。
- 半字号与 1/3/5/7/9px 奇数间距：存量保留，新增禁用（gate 预算只降）。

### 清理结果（2026-12-24 实测，使用层）

| 类别 | 清理前 | 清理后 | gate 预算 |
| --- | ---: | ---: | ---: |
| color | 123 | 127* | 127 |
| spacing | 660 | 90 | 90 |
| radius | 109 | 15 | 15 |
| shadow | 32 | 34* | 34 |
| fontSize | 144 | 62 | 62 |
| duration | 93 | 73 | 73 |

\* color/shadow 微升源于新增 `--ui-overlay-*`/`--ui-state-*` 定义跨度计入使用层（liquid-glass.css 非 `--ui-lg-*` 部分），非新增使用层硬编码；后续把定义跨度口径扩到 `--ui-overlay-*`/`--ui-state-*` 后预算下调。剩余使用层以登记例外为主：奇数间距、半字号、图标语义时长、focus 环、艺术调色板。
