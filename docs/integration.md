# 安装与接入（`Craft UI` · `v26.1229.1`）

运行 `npm ci` 和 `npm run build:registry`。Vue 打包用 `npm run pack:ui`；React 用 `npm run pack:react`；全量打包用 `npm run pack:all`，生成的 `.tgz` 统一输出在 `dist/packs/` 目录，可放进消费项目的 `vendor/` 目录随锁文件固定版本。

> **命名与职责提醒**：`@ai-design-system/*` 是 **`Craft UI`**（GitHub `CraftUI`）的 npm 包作用域；若需客户端在线皮肤/装扮包订阅源，请对接独立的云端站点 **`craft.ohlao.cfd`（联合创意工坊）**。

更新本地 `.tgz` 后，若已经运行的 Vite 仍展示旧接口，用 `vite --force` 重启消费方以刷新依赖预构建；单纯刷新浏览器不会保证清掉旧依赖缓存。打包应在构建完成后执行，避免读取正在生成的声明文件。

`26.1229.1` 全仓锁步同一版本号：Vue 需要 `tokens`、`styles`、`effects`、`stream`、`ui` 五个 `26.1229.1` 包；React 将 `ui` 换为 `react` `26.1229.1`。在放有这些包的目录执行（或直接用 `npm run ui -- sync --target <dir> --mode <tgz|css|workspace> --framework <vue|react|all>` 自动清理旧包并同步新版 `.tgz` / 解包工作区包 / 纯静态 CSS 与 `appearance-presets.js`）：

```sh
npm install ./ai-design-system-tokens-26.1229.1.tgz ./ai-design-system-styles-26.1229.1.tgz ./ai-design-system-effects-26.1229.1.tgz ./ai-design-system-stream-26.1229.1.tgz ./ai-design-system-ui-26.1229.1.tgz
```

> **pnpm 离线防坑**：由于包内相互引用锁定了版本 `"26.1229.1"`，使用 `pnpm` 安装本地 `.tgz`（如置于 `vendor/`）时，必须在消费项目 `package.json` 的 `dependencies` 与 `pnpm.overrides` 中**同时**覆盖全部 5 个包的 `file:` 路径，避免 pnpm 回源公共 npm registry 报 404；可直接执行 `npm run ui -- install --framework <vue|react> --dir vendor --raw` 生成配置片段，或使用 `npm run ui -- sync` 自动同步更新。

### 按分层导入与主风格预设（推荐）

两套框架及 `@ai-design-system/styles` 均提供全量入口与按需分层入口，避免常规后台背上用不到的案例、特效或空间样式：

- **JS 子路径（遵循三级组件选用优先级）**：日常 90% 页面优先仅引入 `@ai-design-system/ui/core`（或 `@ai-design-system/react/core`）；需要智能体或高阶光学特效时再按需加 `/ai`、`/effects`、`/studio`（根入口 `.` 继续聚合全量导出）。
- **一键主题包预设（`<UiTheme theme="...">`）**：优先从 **4 套默认精选主风格**中选择——`paper`（素构·温润纸墨，配 `languages/astryx.css`）、`liquid`（液态·玻璃，配 `languages/ios.css`）、`frost-gold`（霜降·黑金，配 `languages/glass.css`）、`ink`（墨界·极简工程，配 `languages/geist.css`）；完整 12 套 `THEME_PACKS` 与底层 `design` 切片对照表见 [DESIGN.md](../DESIGN.md)（历史别名如 `clarity` / `grid` / `liquid-glass` 自动兼容）。
- **W3C DTCG 标准令牌**：`@ai-design-system/tokens/dtcg.tokens.json` 提供由 `tokens.json` 自动同步生成的 `$type` / `$value` 标准令牌结构，可直接导入 Figma / Tokens Studio 或跨平台设计工具链。
- **CSS 分层**：分层导入时须先引入 `tokens.css`（`@ai-design-system/ui/tokens.css` 或 `@ai-design-system/react/tokens.css`），再按需引入 `core.css`、单语言 `@ai-design-system/styles/languages/<design>.css`（或全量 `languages.css`）、`effects.css`、`ai.css`、`studio.css`（全量一体化入口为 `style.css`）。
- **Tailwind CSS v4 开箱入口**：在 `globals.css` / 入口样式 `@import "tailwindcss";` 之后直接导入 `@ai-design-system/react/layered.css`（或 `@ai-design-system/ui/layered.css`），内部已将 `tokens.css` 置于 `layer(base)`、将 `core.css` + `languages.css` 置于 `layer(components)`，防止组件规则压过 `@layer utilities`。

```vue
<script setup lang="ts">
import { UiTheme, UiButton, UiLayout } from '@ai-design-system/ui/core'
import '@ai-design-system/ui/tokens.css'
import '@ai-design-system/ui/core.css'
import '@ai-design-system/styles/languages/ios.css'
</script>
<template>
  <UiTheme theme="liquid">
    <UiLayout pattern="sidebar">
      <template #navigation>项目导航</template>
      <UiButton variant="primary">开始</UiButton>
    </UiLayout>
  </UiTheme>
</template>
```

`UiTheme` 是作用域，不为所有嵌套容器强铺背景；页面根设置 `background:var(--ui-canvas)` 和 `color:var(--ui-text)`。当宿主选择直接将 `.ui-theme` 挂在 `<html>`（即 `html.ui-theme`，可配合 `@ai-design-system/tokens/appearance-presets` 的 `applyAppearanceToRoot()` 与 `withThemeTransition()`）进行全站主题切换时：`tokens.css` 不会覆盖根元素 `1rem`（字号仅作用于 `.ui-theme:not(:root)` 与 `:where(:root.ui-theme) body`）；且无祖先 `<UiTheme>` 包裹时，Vue 与 React 的内置弹层（`UiDialog`、`UiDrawer`、`UiPopover`、`UiPopconfirm`、`UiTooltip` 等）挂载到 `body` 的 Portal 会自动继承 `<html>` 上的暗色、配色与视觉语言，不会被重置回浅色默认。不要同时导入两套全局 reset。

React 标准接入可按顺序导入 `tokens.css` + `core.css` + 单语言 `languages/<design>.css`（或 Tailwind v4 使用 `@ai-design-system/react/layered.css`），用 `<UiTheme theme="ink">` 或 `themeAttributes` 设置作用域；自定义原生 Portal 可调用 `useUiPortalThemeProps()`（推荐）或 `useUiThemeAttributes()`。

字体解耦：`@ai-design-system/ui` 与 `@ai-design-system/react` 不强绑 `@fontsource/*` 二进制依赖。消费方按需单独安装所需的 `@fontsource/*` 包并在入口导入，保留对应 OFL 许可；不安装时自动回退系统字体栈。标题和正文用 `headingFont`/`font` 分别选择。

迁移时保留消费项目原入口，在其内部逐项转用本库；先验证一个真实页面的成功/失败、焦点、窄屏和主题。业务鉴权、支付、路由和任务取消仍归宿主。

## 居中管理员入口与五形态粒子

`UiAuthLayout pattern="centered"` 将 visual 铺满背景，表单居中；默认 `split` 保持左右分屏。`--ui-auth-height`、`--ui-auth-width` 可调整场景高度与表单宽度。

管理员页的暗卡、输入、按钮和流光样式随框架 `style.css` 一起分发，使用 `ui-auth-console-*` 类名，不需要复制 Demo CSS。以下 Vue 组合将提交交给宿主；纯演示时宿主只显示演示提示：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { UiAuthLayout, UiBackdrop, UiGlowBorder, UiInput, UiButton } from '@ai-design-system/ui'
import '@ai-design-system/ui/style.css'
const emit = defineEmits<{ submit: [credentials: { identifier: string; password: string }]; recover: [] }>()
const identifier = ref(''), password = ref(''), revealed = ref(false)
</script>
<template>
  <UiAuthLayout pattern="centered" class="ui-auth-console" label="管理员登录">
    <template #visual><UiBackdrop kind="grid" color="#3a82ff" /></template>
    <span class="ui-auth-console-kicker">安全控制台</span>
    <UiGlowBorder class="ui-auth-console-card" color="#60a5fa" :duration="3.8">
      <header><h2>管理员登录</h2><p>使用管理员账号密码进入运营控制台</p></header>
      <form class="ui-auth-console-form" @submit.prevent="emit('submit', { identifier, password })">
        <UiInput v-model="identifier" label="管理员邮箱 / 用户名" autocomplete="username" required />
        <div class="ui-auth-console-password">
          <UiInput v-model="password" label="管理员密码" :type="revealed ? 'text' : 'password'" autocomplete="current-password" required />
          <button type="button" :aria-pressed="revealed" @click="revealed = !revealed">{{ revealed ? '隐藏' : '显示' }}</button>
        </div>
        <button type="button" class="ui-auth-console-forgot" @click="emit('recover')">忘记管理员密码？</button>
        <UiButton type="submit" class="ui-auth-console-submit">进入控制台</UiButton>
      </form>
    </UiGlowBorder>
  </UiAuthLayout>
</template>
```

React 同样支持 `pattern="centered"`，背景放在 `visual={<UiBackdrop kind="grid" />}`，相同样式类通过 `className` 使用。`UiInput`、`UiTextarea` 支持可选 `label/hint/error` 与 `onValueChange`，同时兼容原生受控 `value/onChange`；完整管理端消费见 `examples/react/App.tsx`。

旧企业首页使用 `UiBackdrop kind="particle-field" color="#ffffff"`。宿主保持 `position: relative`、明确高度，前景内容用 `position: relative`。`progress` 的 `0`、`0.25`、`0.5`、`0.75`、`1` 分别对应流带、球体、螺旋、环阵、星系，也接受中间值；宿主可绑定滚动/章节进度。`paused` 控制暂停，减少动态时直接到目标形态，WebGL 失败保留静态背景；Vue expose `retry()`，React 改变 `retryKey` 重载。

```sh
npm run dev:examples
# http://127.0.0.1:4319/vue/
# http://127.0.0.1:4319/react/
npm run check:packages
```

所有演示可静态部署，包括模拟 AI/SSE。`stream` 包支持 `fetcher` 注入，默认调用真实 `fetch`；生产项目不导入 `demo-stream`。
