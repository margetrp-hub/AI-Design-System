# 主题包唯一入口（ops 经验回流）

决定：风格不合并，14 个保留（12 主题包 + base 基线 + Quiet Luxury 色板组）。
按 ops 外观面板已验证的做法改设计库：

## 1. 主题包是唯一风格入口
- `UiAppearancePicker`（Vue/React）默认直出全部主题包
  （`ALL_BUNDLES`，含新增 `base` 基线包），不再精选 4 + 更多折叠。
- 点缀色（palettes）与字体（fonts）冗余层默认删除：默认空数组，
  显式传 props 才出现（兼容旧调用）。ops 早已传空，库默认与 ops 对齐。
- 字号/密度是用户偏好（非风格），保留独立调节。

## 2. 风格全套生效
主题包维度：design / palette / material / glassVariant / transparency /
decoration / font / headingFont / buttonFeel / motion / density / mode。
此前 `font`、`headingFont`、`motion`（soft/standard/crisp）只设 data 属性、
无 CSS 落地。新增 `packages/styles/src/theme-foundation.css`：
- 9 套字体栈按 `data-ui-font` / `data-ui-heading-font` 真正切换
  `--ui-font-sans` / `--ui-font-heading`；
- 动效三档按 `data-ui-motion` 切换时长倍率与 flourish
  （soft 慢而柔、crisp 快而利落），reduced-motion 全关。
- 每包新增 `density`（ink/wasteland/nexus/obsidian 紧凑，其余舒适），
  `THEME_PRESETS` 与 bundle 一并携带，选包即整套生效。

## 3. 易用性补齐
- 打开面板自动滚动到当前主题卡（双端）。
- 面板主体可滚动，13 包一屏内可达，不再两段折叠找风格。
- `base` 基线成为正式主题包，可选、可回退。

## 兼容
- `DEFAULT_BUNDLES`（精选 4）、`DEFAULT_PALETTES`、`DEFAULT_FONTS`
  导出保留；旧调用显式传参行为不变。
- Quiet Luxury 仍为色板预设，不进主题入口。
