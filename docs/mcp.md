# MCP Server 接入与主动优化指南（`Craft UI` · `v27.102.2`）

**`Craft UI`**（`ohlao/CraftUI` · `@ai-design-system/*`）内置**零外部依赖**原生 stdio MCP Server（独立发布包 `@ohlao/craft-ui`，二进制命令 `craft-ui` / `craft-ui-mcp`，可直接 `npx @ohlao/craft-ui mcp` 拉起），直连 **610 个导出索引**（`310 Vue + 300 React`，Core 30 主力优先）、W3C DTCG 令牌、`DESIGN.md` **10 大交互与信息架构标准契约**，以及 `design_audit` / `design_optimize` 双门禁。

> **职责分工**：自有项目统一以 `ohlao-craft-ui` MCP + `ai-design-system` Skill 为默认设计主权（优先 4 套主风格 `paper / liquid / frost-gold / ink` + Core 30 主力件 + 10 大交互与信息架构标准）；`craft.ohlao.cfd` 独立负责在线皮肤包分发。

## 运行前置与协议特性

- **运行环境**：Node.js `22.12+`（仅使用 `node:fs`、`node:path`、`node:url` 等内置模块，无需额外安装 `@modelcontextprotocol/sdk`）。
- **索引准备**：首次克隆仓库或修改组件源码后，先在仓库根目录运行一次 `npm run build:registry`，确保 `registry/manifest.json` 处于最新状态（若源码变更后未重建索引，依赖清单的查询工具会返回 `state: "stale"` 提示重建）。
- **启动入口**：
  ```sh
  npm run ui:mcp
  # 或直接由宿主进程通过 stdio 拉起：
  node scripts/mcp-server.mjs
  ```
- **双帧自适应传输**：基于标准 `stdio` JSON-RPC 2.0，自动识别并以相同帧格式回写 **NDJSON 换行分隔帧** 与 **`Content-Length` 头帧**（按 UTF-8 字节长度精确切分），兼容协议版本 `2025-06-18`、`2025-03-26` 与 `2024-11-05`，完整实现 `initialize`、`notifications/initialized`、`ping`、`tools/list`、`tools/call`、`resources/list`、`resources/read`、`prompts/list`、`prompts/get`。

---

## 客户端配置片段

请将下方示例中的 `<path-to-craftui>` 替换为你本地克隆 `CraftUI` 仓库的实际目录路径。

### 1. Antigravity

编辑 Antigravity 的 `mcp_config.json`，在 `mcpServers` 下添加：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

### 2. Claude Code

在项目根目录创建 `.mcp.json`（或写入用户级 Claude 配置的 `mcpServers`）：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "type": "stdio",
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

也可通过 CLI 一键注册：`claude mcp add ohlao-craft-ui -- node <path-to-craftui>/scripts/mcp-server.mjs`。

### 3. Codex

若使用 JSON 格式的 MCP 桥接配置：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

若使用 `~/.codex/config.toml` 原生配置：

```toml
[mcp_servers.ohlao-craft-ui]
command = "node"
args = ["<path-to-craftui>/scripts/mcp-server.mjs"]
```

### 4. Cursor

在工作区 `.cursor/mcp.json`（或全局 `~/.cursor/mcp.json`）中添加：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

### 5. Grok Build

Grok Build 支持标准 `stdio` MCP 接入（自动兼容 NDJSON 与 `Content-Length` 帧）。在 MCP 客户端配置中加入：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

### 6. Gemini CLI

在用户级 `~/.gemini/settings.json` 或项目级 `.gemini/settings.json` 的 `mcpServers` 中添加：

```json
{
  "mcpServers": {
    "ohlao-craft-ui": {
      "command": "node",
      "args": ["<path-to-craftui>/scripts/mcp-server.mjs"]
    }
  }
}
```

---

## 9 个 Tools 参考

所有 Tool 均同时返回文本内容（`content[0].text`）与结构化 JSON 负载（`structuredContent`）。当支持 `raw: true` 的工具开启 `raw` 时，`content[0].text` 直接输出排版好的 Markdown 报告。参数错误、无匹配组件或索引过期（对应 CLI 退出码 `>= 2`）会标记 `isError: true`；而 `design_audit` 命中审美告警（对应 CLI 退出码 `1`）仍以 `isError: false` 返回结构化诊断列表，方便 AI 逐条修复。

| Tool 名称 | 参数签名 | 功能与返回要点 |
| --- | --- | --- |
| `design_doctor` | `{}` | 检查 `registry/manifest.json` 新鲜度、已验证组件计数（Vue `306` / React `296`，共 `602`）、6 个工作区包版本一致性及核心构建产物体积预算（`bundleBudgets`）。 |
| `design_find` | `{ framework: "vue" \| "react", query: string, layer?: "core" \| "ai" \| "effects" \| "studio" }` | 支持**任务意图词**（如 `撤销`/`undo`、`键盘指令`/`快捷键`、`渐进披露`、`空状态`/`容错`）、关键词与外部动效别名检索，按 Tier 1 → Tier 2 → Tier 3 排序返回。 |
| `design_show` | `{ framework: "vue" \| "react", query: string, layer?: "core" \| "ai" \| "effects" \| "studio", markdown?: boolean, raw?: boolean }` | 查询单个组件完整类型化 API；传入 `markdown: true` 时直出单组件纯净 AI Markdown 规格（Props 表、`--ui-*` 变量、键盘/无障碍与 `prefers-reduced-motion` 契约）。 |
| `design_list` | `{ framework: "vue" \| "react", layer?: "core" \| "ai" \| "effects" \| "studio" }` | 列出目标框架（及可选子包分层）下的全部已导出组件清单。 |
| `design_brief` | `{ framework: "vue" \| "react", page?: "landing" \| "admin" \| "settings" \| "ai" \| "auth", design?: "base" \| "ios" \| "material" \| "glass" \| "geist" \| "carbon" \| "atelier" \| "astryx" \| "brutal" \| "nexus" \| "bento" \| "obsidian", raw?: boolean }` | 生成页面设计简报：含 `Reference Lock`、**10 大交互与信息架构标准契约（`interactionStandards`）**、三级推荐组件、样式层、`Decision Ledger` 与 `Anti-AI-Slop` 清单。 |
| `design_prompt` | `{ framework: "vue" \| "react", query: string, layer?: "core" \| "ai" \| "effects" \| "studio", raw?: boolean }` | 为指定组件生成即拷即用的接入与迁移提示词配方，内含真实分层导入语句、配套 CSS 层、API 约束及空态/加载/错误/恢复四态要求。 |
| `design_audit` | `{ targetPath?: string, raw?: boolean }` | 运行反 AI Slop、交互与信息架构门禁：拦截硬编码紫蓝、行内 `#fff`/`#000`、`.ui-* !important`、营销套话、啰嗦副标题 `verbose-explanatory-copy`、异构中点拼汤 `middot-metadata-soup`、教学废话与内部皮肤 ID 裸露 `bare-copy-filler`、中文界面无义英文角标 `decorative-english-status-in-zh`、`window.alert`、阻塞确认 `window.confirm`（`raw-window-confirm`）、`font-weight: 900`、`transition: all`、`blur(>=30px)` 与未节流 `scroll`。 |
| `design_optimize` | `{ targetPath?: string, fix?: boolean, raw?: boolean }` | 扫描消费侧代码的性能、主题语义与审美优化点，按 `high` → `medium` → `low` 优先级排序输出 `suggestions` 与 `expectedBenefits`；传入 `fix: true` 时安全执行确定性自动重写。 |
| `design_tokens` | `{ skin?, mode?, density?, palette?, design?, font?, headingFont?, motion?, scale?, reducedMotion? }` | 调用 `@ai-design-system/tokens` 运行时实时解析设计令牌，返回 `{ state: "resolved", options, tokens, cssVars, native, chartPalette, colorRecipes }`。 |

### `design_tokens` 参数枚举与输出字段

- `skin`：`"console"`（默认）| `"workspace"` | `"warm"`
- `mode`：`"light"`（默认）| `"dark"`
- `density`：`"comfortable"`（默认）| `"compact"`
- `palette`：动态同步 `packages/tokens/definitions.js` 全量 22 套调色板（含 `"default"`、`"ios"`、`"google"`、`"glacier"`、`"liquid-glass"`、`"cobalt"`、`"bento"`、`"obsidian"`、`"black-gold"`、`"wasteland-industrial"`、`"neutral-black"`、`"nexus"`、`"pop"`、`"vermilion"`、`"mineral"`、`"jade"`、`"iris"`、`"dream-pink"`、`"powder-blue"`、`"yellow-violet"`、`"workspace"`、`"warm"`）
- `design`：`"base"` | `"ios"` | `"material"` | `"glass"` | `"geist"` | `"carbon"` | `"atelier"` | `"astryx"` | `"brutal"` | `"nexus"` | `"bento"` | `"obsidian"`
- `font` / `headingFont`：`"system"` | `"geist"` | `"noto-sans"` | `"noto-serif"` | `"plex-mono"` | `"manrope"` | `"space-grotesk"` | `"fraunces"` | `"wenkai"`
- `motion`：`"standard"` | `"crisp"` | `"soft"` | `"none"`
- `scale`：`number`（字号缩放系数，自动钳制在 `[0.8, 1.25]`）
- `reducedMotion`：`boolean`（默认 `false`）
- **返回负载**：`tokens`（语义键值）、`cssVars`（完整 `--ui-*` CSS 自定义属性映射，优先调用 `@ai-design-system/tokens` 的 `toCssVars`）、`native`（供原生/Canvas 消费的数值化字号、圆角、间距与动效参数）、`chartPalette`（明暗自适应分类图表色板）及 `colorRecipes`。

---

## 3 个 Resources 参考

| URI | MIME 类型 | 对应仓库源文件 | 用途 |
| --- | --- | --- | --- |
| `design://manifest` | `application/json` | `registry/manifest.json` | 全量已验证 Vue / React 组件与工具函数的机器可读注册表。 |
| `design://tokens/dtcg` | `application/json` | `packages/tokens/dtcg.tokens.json` | 符合 W3C DTCG 标准的 `$type` / `$value` 跨平台设计令牌源。 |
| `design://contract` | `text/markdown` | `DESIGN.md` | Craft UI 架构级设计契约、10 大交互与信息架构铁律、两层主题对照表、三级组件选用指南、四类颜色分工与排版规范。 |

> **动态组件规格与 `llms.txt` 资源模板（`resources/templates/list`）**：除上述 3 个核心静态资源外，`resources/read` 原生支持按需读取 `design://llms`（根 `llms.txt` 紧凑全局索引）、`design://component/<framework>/<name>`（如 `design://component/react/UiButton`）与 `design://component/<name>`（跨端合并 Markdown 规格）。

---

## 2 个 Prompts 参考

| Prompt 名称 | 参数列表 | 生成的工作流编排 |
| --- | --- | --- |
| `design_build_page` | `framework`（必填：`"vue"` \| `"react"`）、`page?`（`"landing"` \| `"admin"` \| `"settings"` \| `"ai"` \| `"auth"`）、`design?`（12 套视觉语言，默认优先 4 套精选主风格对应的 `astryx` / `ios` / `glass` / `geist`）、`goal?`（页面业务目标） | 自动附带实时生成的 `DESIGN.md` 页面简报快照，引导 Agent 依次执行：① `design_brief` 锁定视觉语言与决策账本 → ② `design_show` / `design_prompt` 核实真实导出签名（优先 Core 第一级主力原语） → ③ `design_tokens` 读取 `--ui-*` 语义令牌 → ④ 按需引入 `layered.css` 或单语言切片 → ⑤ 交付前运行 `design_audit` + `design_optimize`。 |
| `design_review_page` | `targetPath`（必填：待审查文件或目录）、`framework?`（`"vue"` \| `"react"`）、`autoFix?`（`"true"` \| `"false"`） | 引导 Agent 对既有消费侧页面执行闭环体检：① `design_audit` 排查审美反模式 → ② `design_optimize`（按 `autoFix` 决定是否自动修复确定性问题）按优先级收敛包体与合成器性能 → ③ 对照 `design://contract` 核查色彩角色、图标步进与同心圆角 → ④ 汇报剩余需结合业务上下文手工重构的项。 |

---

## AI 主动优化工作流（`design_optimize` / `ui optimize`）

除审美门禁 `audit` 外，工具链提供面向消费侧工程的**主动优化引擎**，既可通过 MCP 调用 `design_optimize`，也可直接在命令行运行：

```sh
# 仅巡检并输出 JSON 报告（按 high -> medium -> low 排序并列出预期收益）
npm run ui -- optimize <target-path>

# 输出可读 Markdown 主动优化报告
npm run ui -- optimize <target-path> --raw

# 对确定性安全规则直接执行原位重写修复
npm run ui -- optimize <target-path> --fix
```

### 巡检维度与 `--fix` 安全边界

主动优化引擎不会盲目篡改可能改变业务语义或层叠契约的代码，而是严格区分**确定性安全自动修复**与**需结合语义审阅的结构建议**：

| 规则标识 | 关注问题 | `--fix` / `fix: true` 行为 |
| --- | --- | --- |
| `full-bundle-style-import` | 直接导入全量 `@ai-design-system/*/style.css` 或全量 `languages.css` 导致首屏冗余 | **仅建议（不自动改写）**：提示切换为 Tailwind v4 友好的 `layered.css`，或拆分为 `tokens.css` + `core.css` + 单语言 `@ai-design-system/styles/languages/<name>.css`。 |
| `css-transition-all` | CSS `transition: all` 或类名 `transition-all` 触发布局属性重排抖动 | **自动安全重写**：重写为合成器与高频交互友好的显式属性列表（`color, background-color, border-color, transform, opacity`，保留原有持续时间与缓动函数）。 |
| `excessive-backdrop-blur` | `backdrop-filter: blur(>=30px)` 造成高分辨率视口与移动端 GPU 掉帧 | **自动安全重写**：收敛为清透且帧率稳定的 `blur(16px)`。 |
| `black-font-weight` | `font-weight: 900` 或 `font-black` 导致中文与无衬线标题笔画粘连发闷 | **自动安全重写**：收敛为清晰的 `font-weight: 700` / `font-bold`。 |
| `inline-hardcoded-color` / `hardcoded-indigo-violet` | 模板或样式中写死 `#fff`、`#000`、`#6366f1`、`#8b5cf6` 破坏明暗双模与色板切换 | **仅建议（不自动改写）**：提示根据实际角色替换为 `var(--ui-surface)`、`var(--ui-text)`、`var(--ui-on-accent)` 或 `var(--ui-accent)`，防止误伤深色徽章或特定品牌插画。 |
| `important-ui-override` | 使用 `!important` 强行覆盖 `.ui-*` 组件内部样式 | **仅建议（不自动改写）**：提示改为通过 `<UiTheme>`、组件公开 `variant`/`size` Props 或作用域 `--ui-*` 变量定制。 |
| `unthrottled-scroll-listener` / `banned-marketing-filler` | 未节流 `scroll` 监听、空洞营销口号或裸 `window.alert()` | **仅建议（不自动改写）**：提示改用 CSS Scroll-Driven Animations / `requestAnimationFrame` + `{ passive: true }`、具象产品文案及 `useToast` / `UiAlert`。 |
| `raw-window-confirm` / `verbose-explanatory-copy` | 原生阻塞确认 `window.confirm(` 或超长啰嗦 `description="..."` 说明文 | **仅建议（不自动改写）**：常规可逆操作改用 `0ms` 乐观更新 + 带撤销（`⌘Z`）的 `useToast()`（高危不可逆用 `UiPopconfirm`/`holdDuration`）；副标题说明文精简至 `<=60` 字或留白。 |

### 推荐闭环顺序

1. **自动收敛确定性项**：在完成页面初稿或接手存量页面时，先运行 `design_optimize({ targetPath, fix: true })`（或 `npm run ui -- optimize <path> --fix`），一键消除 `font-weight: 900`、`transition: all` 与超重毛玻璃模糊。
2. **语义化改造高优建议**：按返回报告中的 `high` 优先级项，将全量 `style.css` 替换为按需分层 CSS，将写死色值替换为对应的 `--ui-*` 语义变量，并移除 `.ui-*` 上的 `!important` 覆盖。
3. **双门禁复验清零**：再次运行 `design_optimize({ targetPath })` 与 `design_audit({ targetPath })`，确认两者均达到 `state: "clean"` 后再进入真实视口（`1440px` / `390px`、亮暗双模与键盘焦点）验收。
