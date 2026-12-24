# 视觉重量体系（Visual Weight）

此前全站基本是白：canvas / panel / raised 都是近白，页面没有重心，
状态色也只是浅底 + 中等饱和前景，立不住。本体系给每一套主题
（12 design × 22 palette × 浅/深，主题包 14 风格）补齐一条
**重量阶梯**，全部由该主题既有 token 以 `color-mix` 派生，
不新增任何一套主题的硬编码色值；换主题、换配色、切深色，
阶梯自动跟随，形状/性格（圆角、描边、玻璃、阴影）仍归 design 层。

## Token 清单

定义位置：`packages/tokens/tokens.json` 的 `base`（浅色派生式）
与 `dark`（方向翻转项），经 `build-tokens` 生成 `tokens.css`，
因此只引 tokens 的下游也能拿到；组件消费规则在
`packages/styles/src/visual-weight.css`（并入 `core.css`）。

### Surface 阶梯（由轻到重）

| Token | 派生 | 用途 |
| --- | --- | --- |
| `--ui-surface-sunken` | 浅：`canvas 93% + text`；深：`canvas 70% + 黑` | 侧栏 / 顶栏 / 导航的「深一档」锚点档 |
| `--ui-surface-canvas` | `var(--ui-canvas)` | 页面底 |
| `--ui-surface-panel` | `var(--ui-surface)` | 默认卡片 / 面板 |
| `--ui-surface-raised` | `var(--ui-raised)` + `--ui-shadow-raised` | 抬升卡、主指标 |
| `--ui-surface-inverse` | 浅：`text 90% + accent`（深色锚点）；深：`text 92% + accent`（反相浅锚点） | 全页唯一重心 |
| `--ui-surface-inverse-raised` | `inverse 86% + canvas` | 锚点内部的次级块 / pill |
| `--ui-text-on-inverse` / `--ui-text-on-inverse-muted` | `canvas` / `canvas 68% + inverse` | 锚点上的文字两档 |
| `--ui-border-panel` | `border 82% + text` | canvas 与 panel 都近白时由边框承重 |
| `--ui-border-inverse` | `canvas 24% + inverse` | 锚点边框 / 分隔线 |
| `--ui-shadow-raised` / `--ui-shadow-inverse` | 由 `text` / `inverse` 派生（深色改黑影） | 抬升与锚点的投影重量 |

### Emphasis 文字阶梯

| Token | 派生 | 用途 |
| --- | --- | --- |
| `--ui-text-strong` | `var(--ui-text)` | 标题、结论、关键数字 |
| `--ui-text-default` | `text 86% + muted` | 正文 |
| `--ui-text-muted` | `var(--ui-muted)` | 次级说明、标签 |
| `--ui-text-faint` | `muted 68% + surface` | 占位、装饰、脚注（不承载正文，对比度约 3:1） |
| `--ui-weight-strong` / `--ui-weight-emphasis` / `--ui-weight-body` | `650 / 600 / 400` | 与颜色阶梯配套的字重 |

工具类：`.ui-text-strong` / `.ui-text-default` / `.ui-text-muted` /
`.ui-text-faint`；任意块可用 `data-ui-weight="sunken|panel|raised|inverse|inverse-raised"`
直接取一档 surface（含配套文字色）。

### 数字权重

| Token | 值 | 用途 |
| --- | --- | --- |
| `--ui-number-weight` | `700` | KPI / Stat 默认数字 |
| `--ui-number-weight-strong` | `760` | 主指标 / 锚点数字 |
| `--ui-number-size` | `clamp(1.5rem, 2.6vw, 2.05rem)` | 默认数字字号 |
| `--ui-number-size-strong` | `clamp(1.9rem, 3.4vw, 2.6rem)` | 强档数字字号 |
| `--ui-number-tracking` | `-0.02em` | 数字字距 |

`.ui-number`（可加 `data-emphasis="strong"`）是裸数字的工具类；
`UiStatCard` 的数值已改走这组 token。

### 状态色立住（前景压深 + 底衬 + 描边）

每种状态 `info / success / warning / danger` 新增三档，
浅色向 `text` 压深、深色向 `text` 提亮，同一公式双向成立：

| Token | 派生 |
| --- | --- |
| `--ui-{state}-ink` | `{state} 80% + text`（前景） |
| `--ui-{state}-fill` | `{state}-soft 78% + {state}`（底衬，比 soft 深一档） |
| `--ui-{state}-border` | `{state} 36% + transparent`（描边） |

另有 `--ui-accent-strong`（`accent 84% + text`）供主色文字/当前态压深。
已核验全部 skin × palette × 浅深组合：`ink` 在 `fill` 上对比度 ≥ 4.6:1，
`text-on-inverse` 在 `inverse` 上 ≥ 10:1，`text-default` 在 panel 上 ≥ 10:1。

## 组件落地

- **UiPanel（Card）** 新增 `emphasis?: "default" | "raised" | "inverse"`
  （Vue + React 同步）。`raised` 抬升 + 强边框 + 投影；
  `inverse` 是深色锚点卡，标题/正文/muted 自动翻到 on-inverse 两档。
- **UiStatCard** `emphasis` 新增 `"inverse"`；`primary` 改为 raised 档 +
  数字强档（`--ui-number-*-strong`）；delta pill 改状态 ink/fill/border。
- **UiAppShell 侧栏 / UiLayout 导航与顶栏**：默认 rail 填充由
  `--ui-surface` 下沉为 `--ui-surface-sunken`（`languages.css` 默认值），
  已有性格的设计保留：ios/glass 玻璃 rail、material/nexus/bento 的 soft rail、
  liquid/frosted 材质 rail 均不变。`UiTopbar` 背景改为 sunken 82% + 毛玻璃，
  标题走 text-strong。`UiSidebarNav` 底改为 sunken，hover 升 panel，
  当前项 accent-soft + accent-strong + 左侧 accent 指示条。
- **UiBadge**：状态 tone 改 ink/fill/border 三件套，字重升 emphasis 档；
  中性 badge 改 sunken 底 + panel 边框 + text-default，不再是灰字浅灰底。
- **UiButton 主次阶梯**：primary = accent 实底 + weight-strong；
  secondary = panel 底 + border-panel + weight-emphasis；
  outline = 透明 + border-strong；ghost = 透明 + text-default（退后）；
  danger = danger ink/fill/border。各 design 的按钮形状/质感覆盖不变。

展示页：总览（`#overview`）新增「视觉重量」示范区——surface 五阶色板、
三档 StatCard、inverse 锚点卡、文字阶梯、按钮阶梯、状态 badge；
一组件一页结构不变。

## 使用纪律

1. **一页一个重心**：`inverse` 锚点每页至多一个（或一组同属一个结论的
   锚点卡）。两个锚点互相抵消，等于没有锚点。
2. **锚点克制**：锚点只承载全页最重要的结论/数字；表单、列表、长文
   不进锚点。锚点内部只用 inverse-raised 做次级块，不再叠 panel 白卡。
3. **阶梯不跳级堆叠**：sunken 只给框架层（侧栏/顶栏/导航），
   内容区从 canvas 起步；raised 只给「比邻居重要一档」的卡，
   全页 raised 超过约 1/3 就失去意义。
4. **文字阶梯与 surface 配对**：sunken 上的次级文字用 text-default
   而非 muted（muted 在 sunken 上最差约 4.3:1）；faint 永不承载正文。
5. **状态色只用 ink/fill/border 三件套**，不要再拿 `{state}` 原色
   直接压 `{state}-soft`；原色保留给图标、进度条等图形元素。
6. **下游不要自创重量色**：需要新档位先看阶梯是否已有；
   确需扩展时在 tokens 层以 color-mix 派生新增，保证 14 风格自动跟随。

## 下游升级路径

- **零改动跟随**：升级 `@ai-design-system/tokens` + `styles`（或 ui/react
  包）后，侧栏/顶栏下沉一档、badge/状态色立住、按钮阶梯、Stat 数字权重
  自动生效；不改任何业务代码。
- **可选采用锚点**：把每页最重要的结论卡改为
  `<UiPanel emphasis="inverse">` 或 `<UiStatCard emphasis="inverse">`，
  主指标改 `emphasis="primary"`。React 同名 prop。
- **自绘区块**：用 `data-ui-weight` 属性或直接引用
  `--ui-surface-*` / `--ui-text-*` / `--ui-number-*` token，
  不要硬编码深色背景——深色模式下 inverse 是反相浅锚点，
  硬编码会在深色下失效。
- **覆盖点**：单主题想微调锚点深浅，覆盖 `--ui-surface-inverse`
  一个 token 即可，on-inverse 文字与 inverse-raised 会随之派生；
  不要逐组件改色。
