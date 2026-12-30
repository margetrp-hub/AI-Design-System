# @ai-design-system/tokens

无 Vue、React 或浏览器依赖的基础包。唯一编辑源为 `tokens.json`；`tokens.css`、`definitions.js` 与符合 W3C DTCG 规范的 `dtcg.tokens.json` 均由 `npm run build:tokens` 自动同步生成。

- Web：导入 `@ai-design-system/tokens/tokens.css`，在容器上使用 `class="ui-theme" data-ui-skin="console" data-ui-palette="iris" data-ui-mode="light"`。
- W3C DTCG 工具链（Figma Variables / Tokens Studio / Style Dictionary v4）：导入 `@ai-design-system/tokens/dtcg.tokens.json`（标准 `$type` / `$value` 结构）。
- 任意 JS：`resolveTokens({skin:'warm',palette:'jade',mode:'dark'})` 返回语义值。
- 原生端：`getNativeTokens({skin:'workspace',palette:'cobalt',mode:'light',reducedMotion:true})` 返回颜色、数字尺寸（含固定图标容器档位 `iconSizes: 16/24/32/40`、同心圆角 `radii.inner`、`4/8px` 倍数 `spacing`）和时间。原生字号仍尊重系统字体放大；不要关闭 allowFontScaling。

console / workspace / warm 为底层兼容种子，工作台不再提供项目预设入口。完整视觉语言包含 **12 套 `design` 切片**（`base` / `ios` / `glass` / `material` / `geist` / `carbon` / `atelier` / `astryx` / `brutal` / `nexus` / `bento` / `obsidian`）与 **12 套规范 `THEME_PACKS`**（默认精选 4 套主风格：`paper` / `liquid` / `frost-gold` / `ink`）、**22 套调色板**（默认精选 6 颗点缀色）与 **9 套字体栈**；完整视觉语言需配合 `@ai-design-system/styles` 的分层样式与 `@ai-design-system/{ui,react}` 组件实现，不能把几个设计值等同于完整页面。配色仅覆盖语义颜色，密度和文字缩放独立。

`font` / `headingFont` 可选系统、Geist、Noto Sans/Serif SC、Plex Mono、Manrope、Space Grotesk、Fraunces、文楷；本包只提供CSS字体栈，实际字体资源由消费方按需安装对应 `@fontsource/*` 字体包（未安装时回退系统字体栈）。玻璃透明度、clear/regular材质和SVG折射由Web UI层处理，不在原生数值映射中伪造。

`colorRecipes.workbench / soft / garden` 提供可组合的分类色。每组包含 label 和 colors 数组；颜色名为 blue / violet / teal / amber / rose / lime。`resolveTokens` 和原生 colors 同时提供 `category-blue-soft`、`category-blue-ink`、`category-blue-solid` 等值；明暗分别校准。类别颜色不能替代 info / success / warning / danger 的状态含义。

不输出 Web 阴影到 React Native，不携带 CSS 字体栈到原生；平台自行处理字体、阴影、焦点、弹层、安全区和滚动。此包提供值，不是 React Native / Uni-app 组件库。React Native 和各 Uni-app 目标端尚未运行验证。
