# 硬编码颜色审计（Hardcoded Colors Audit）

> 目的：把散落在样式/组件/effects 里的字面颜色分清「定义」与「使用」，并对**状态色异版**（用非 canonical 值冒充 success/warning/danger/info）设门禁。工具：`scripts/audit-colors.mjs`；测试：`tests/hardcoded-colors.test.mjs`。

## 审计方法

```bash
node scripts/audit-colors.mjs           # 人读报告，exit 0
node scripts/audit-colors.mjs --json    # JSON 报告（totals/byLayer/byRoot/files/topValues/variants/...）
node scripts/audit-colors.mjs --check   # 门禁：仍有状态色异版时 exit 1，清零 exit 0；参数错误 exit 2
node --test tests/hardcoded-colors.test.mjs
```

- 扫描根（源码层，不扫生成物）：`packages/styles/src`、`packages/ui/src`、`packages/react/src`、`packages/effects`；扩展名 `.css/.vue/.ts/.tsx/.js/.mjs`，排除 `*.d.ts`、`node_modules`、`dist`。`packages/styles/*.css`、`packages/tokens/tokens.css` 等生成文件不在扫描内，避免重复计数。
- 匹配字面颜色：hex（3/4/6/8 位）、`rgb()/rgba()`、`hsl()/hsla()`。`color-mix(in srgb, ...)` 本身不计，其内部的字面颜色照常计。唯一值按小写原文计（`#fff` 与 `#ffffff` 算两个值），与基线口径一致，保证清理前后可比。
- canonical 状态色不硬编码在脚本里，运行时从事实源 `packages/tokens/tokens.json`（`base`/`dark`）读取；token 改值，审计口径自动跟随。

## 分类口径：定义层 vs 使用层

每一处字面颜色按所在位置分类：

| 层 | 口径 |
| --- | --- |
| 定义层（definition） | token/主题定义文件整文件计入：`packages/styles/src/appearance-picker.css`、`core-base.css`、`ai-base.css`、`desktop-shell.css`、`kinetic.css`；`packages/tokens/**`（canonical 事实源，默认不在扫描根内，若加入亦计定义层）；`liquid-glass.css` 中 `--ui-lg-*` 自定义属性定义跨度内的颜色 |
| 使用层（usage） | 其余全部，包括 `liquid-glass.css` 中 `--ui-lg-*` 定义之外的颜色 |

注意：定义层文件里出现状态色异版 fallback 仍然报（见下），分类只是盘点口径，不是豁免。例：基线时 `desktop-shell.css` 虽在定义层清单内，其 9 处状态色异版照常计入 variants。

## Canonical 状态色表

事实源 `packages/tokens/tokens.json`，生成到 `packages/tokens/tokens.css` 的 `--ui-*` 变量。**状态 token 的定义只允许出现在 tokens**；使用层引用写 `var(--ui-success)`，需要 fallback 时只能写下表 light 值（如 `var(--ui-success, #176d43)`），这算引用不算定义。

| 状态 | light | light-soft | dark | dark-soft |
| --- | --- | --- | --- | --- |
| success | `#176d43` | `#e6f5ed` | `#83dfae` | `#18382a` |
| warning | `#815009` | `#fff2d7` | `#f4cc82` | `#42331c` |
| danger | `#b32939` | `#fcebed` | `#ffabb6` | `#48252c` |
| info | `#2458b2` | `#eaf2ff` | `#b4cfff` | `#1d304c` |

## 状态色异版检测

两条规则，命中任一即报（同一处双命中合并为一条，`reasons` 列全）：

1. **已知异版值**（多为 Tailwind 色板漂移进来的 fallback），出现在扫描根任意位置即报：
   - success：`#16a34a`、`#22c55e`、`#15803d`、`#059669`、`#10b981`
   - warning：`#d97706`、`#f59e0b`、`#b45309`、`#eab308`
   - danger：`#dc2626`、`#ef4444`、`#b91c1c`、`#e11d48`
   - info：`#2563eb`、`#3b82f6`、`#1d4ed8`、`#0284c7`
   - 刻意不列 `#0ea5e9`/`#60a5fa`/`#38bdf8` 等天蓝：它们在本仓是 accent/艺术调色板默认值，不是 info 状态替身；写错的 info fallback 由规则 2 捕获。
2. **上下文规则**：`var(--ui-<status>[-soft], <字面颜色>)` 的 fallback 与上表对应 light 值不一致即报——不管这个值在不在已知名单里，未来漂移的新值也挡得住。

另外单独盘点 **canonical 值裸写在使用层**（`canonicalInUsage`，如直接 `color: #176d43`）：不是异版，但绕过 token、主题/暗色不跟随，应改 `var(--ui-*)`。基线时为 0 处。

修复方式：异版 fallback 改 canonical light 值或直接去掉 fallback；裸写状态色改 `var(--ui-*)`；canvas/effects 里语义为状态的颜色（如成功对勾描边）改读 token 或 canonical 值。

## 保留例外规则

以下字面颜色允许保留，但须满足各自条件；**脚本不做 pattern 白名单**，新增例外先在本文登记文件与理由，状态色异版例外另需登记到脚本 `EXCEPTED_VARIANTS`（`file + value + reason`，报告中单列 `exceptedVariants`，不计门禁失败）。

1. **主题/token 定义**：上节定义层文件与 `packages/tokens/**`。条件：颜色是被定义的主题值本身；借定义层文件写使用层样式、或在其中写状态色异版 fallback，不在例外内。
2. **艺术调色板**：颜色即数据/预设本身，如主题预设色板（`packages/ui/src/ai/UiThemeTokenEditor.vue`、`packages/react/src/ai/ai.tsx` 的 preset tokens）、effects 的艺术默认值与画布调色（`packages/effects/optical.js`、`studio-3d.js`、`craft.js`、`index.js` 的 `#579eff`/`#60a5fa` 等）、外观色卡、窗口红绿灯（`ai-base.css` 的 `#ff6057`/`#febc2e`/`#28c840`）。条件：不得冒充语义状态色——语义为 success/warning/danger/info 的颜色不走此例外（例：`optical.js` 成功对勾的 `#059669` 基线时被报，属应修项而非调色板例外）。
3. **二维码**：`packages/ui/src/data/UiQrCode.vue` 的 `#ffffff` 背景 / `#0f172a` 前景。二维码可扫性依赖与主题无关的固定高对比，禁止 token 化（暗色主题下反色会扫不出）。

## 基线实测（审计时，清理前）

2026-12-24 审计基线，`node scripts/audit-colors.mjs` 实测：

| 范围 | 处数 | 文件 | 唯一值 |
| --- | ---: | ---: | ---: |
| 全仓（四扫描根） | 674 | 27 | 346 |
| 定义层 | 361 | 6 | 242 |
| 使用层 | 313 | 22 | 131 |
| `packages/styles/src` | 457 | 13 | 259 |
| `packages/ui/src` | 64 | 6 | 32 |
| `packages/react/src` | 57 | 4 | 28 |
| `packages/effects` | 96 | 4 | 70 |

（`liquid-glass.css` 跨两层：定义 20 处 / 使用 7 处，故两层文件数之和比总数多 1。）

状态色异版基线 **26 处**：`micro-interactions.css` 8、`app-shell.css` 7、`desktop-shell.css` 9、`business.css` 1（`--ui-category-amber-solid` 的 fallback `#d97706`，category amber canonical solid 为 `#b47712`）、`packages/effects/optical.js` 1（`#059669`）。canonical 值裸写在使用层：0 处。

## 门禁用法

- `tests/hardcoded-colors.test.mjs`（随 `npm test` 的 `tests/*.test.mjs` 一起跑）断言三件事：① `micro-interactions.css`/`app-shell.css` 使用层无状态色异版 fallback（已知异版值不出现，且任何状态 fallback 必须等于 canonical light 值）；② canonical 状态色只在 tokens 定义（扫描根内不得赋值 `--ui-<status>[-soft]:`，tokens 内 light/dark 定义齐全）；③ 审计脚本可运行、分类计数 > 0 且定义+使用=总数、`--check` 退出码与 variants 是否清零一致。
- 全仓门禁：`node scripts/audit-colors.mjs --check`。异版未清零前为红（exit 1）属预期；清零后可接入 CI/`check` 链。新增已知异版值时，脚本 `KNOWN_STATUS_VARIANTS` 与测试名单须同步更新。

## 清理后更新（2026-12-24，v1.33.0）

使用层 313→139，剩余主要为主题编辑器色板数据（64，双端）、effects 艺术调色板（收拢为命名常量）、scrollbars root fallback、二维码黑白，均有 `Token exception:` 注释。状态色异版 26→0，`node scripts/audit-colors.mjs --check` 已绿。

| 范围 | 处数 | 文件 | 唯一值 | 日期 |
| --- | ---: | ---: | ---: | --- |
| 全仓（四扫描根） | 492 | 23 | 305 | 2026-12-24 |
| 定义层 | 353 | 6 | 238 | 2026-12-24 |
| 使用层 | 139 | 17 | 75 | 2026-12-24 |
| 状态色异版 | 0 | — | — | 2026-12-24 |
| canonical 裸写使用层 | 1（optical Canvas 镜像，有意例外） | — | — | 2026-12-24 |
