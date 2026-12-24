# 分析图表层（Charts）

> 八种分析型图表共用一套视觉语言：同一色板、同一字体层级、同一玻璃 tooltip、同一入场编排。样式事实源：`packages/styles/src/charts.css`（由 `scripts/build-styles.mjs` 并入 `core.css`，位于 `liquid-glass.css` 之后）。组件：`UiSankeyChart`、`UiHeatmapCalendar`、`UiBeeswarmChart`、`UiSlopeChart`、`UiBulletChart`、`UiTreemapChart`、`UiRiverChart`、`UiRoseChart`（Vue/React 双端同名）。组件只负责几何与数据映射，颜色/字体/强调/动效全部走本层类名与 token，禁止在组件内硬编码 hex/rgb。

## 八图适用场景

| 图表 | 回答的问题 | 适用场景 | 数据形状 | 不适合 |
| --- | --- | --- | --- | --- |
| 桑基图 Sankey | 流量从哪来、到哪去、损耗在哪 | 转化漏斗、预算分配、请求路由、能量/成本流向 | `nodes[{id,label}]` + `links[{source,target,value}]` | 节点 >30、存在环路、需要精确读数 |
| 热力日历 Heatmap Calendar | 哪段时间活跃/异常 | 活跃度、提交记录、告警密度、值班负荷（按日/周） | `cells[{date,value}]`，可带负值 | 需要看趋势形状、日期跨度 <2 周 |
| 蜂群图 Beeswarm | 分布长什么样、个体在哪 | 延迟分布、评分分布、用户分层、异常点定位 | `points[{id,value,group?}]` | 点数 >800（改直方图/密度图）、只需均值 |
| 坡度图 Slope | 排名/数值在两时点间怎么变 | 版本前后对比、季度排名变化、A/B 前后 | `series[{id,label,before,after}]` | 时点 >3（改折线）、系列 >15 |
| 子弹图 Bullet | 离目标还差多少 | KPI 达成、配额用量、SLO 预算消耗 | `items[{label,value,target,max,ranges?}]` | 无明确目标值、多指标不可比量纲混排 |
| 树图 Treemap | 占比结构、谁占大头 | 存储占用、成本构成、流量来源占比 | 层级 ` {id,label,value,children?[]}` | 层级 >3、最小块需精确读数、负值 |
| 河流图 Streamgraph | 构成随时间如何此消彼长 | 渠道构成演变、话题热度、版本份额迁移 | `series[{id,label,points[{t,value}]}]` | 需要读绝对值（改堆叠柱）、系列 >8 |
| 玫瑰图 Rose | 多个维度整体健康度 | 服务健康评分、能力雷达的极坐标变体、时段分布 | `petals[{label,value,max}]` | 维度 >12、维度间需精确两两比较（改条形） |

选型原则：先问「读者要做的判断是什么」——流向选桑基、时间密度选热力、分布选蜂群、变化选坡度、目标选子弹、占比选树图、构成演变选河流、多维健康选玫瑰。答不上判断的问题，不要上图。

## 统一规范

### 色板

- 分类色固定顺序，同一索引在所有图与图例中同色：`.ui-chart-series-0..5` 依次映射 `--ui-category-{blue,violet,teal,amber,rose,lime}-solid`，同时设置 `fill`/`stroke`/`color`。超过 6 个系列先聚合为「其他」，不要循环复用颜色冒充新系列。
- 语义色：`.ui-chart-positive` = `--ui-success`、`.ui-chart-negative` = `--ui-danger`、`.ui-chart-warning` = `--ui-warning`。语义色只表达好坏，不当分类色用。
- 热力阶梯：`.ui-chart-heat-0..4` 为 `--ui-success` 在 `--ui-surface` 上 7%→92% 的 `color-mix` 五阶（0 为近空），负值 `.ui-chart-heat-neg-1..2` 为 `--ui-danger` 38%/78% 两阶。阶梯随浅/深主题自动适配，组件只做数值分桶。
- 白色高光一律用 `--ui-lg-specular` 经 `color-mix` 稀释，不写字面白。

### 字体

- 容器 `.ui-chart`：`font-family: inherit`、`font-variant-numeric: tabular-nums`、`position: relative`（tooltip 定位锚点）。图表不自带字体栈，跟随宿主主题。
- `.ui-chart-label`：`--ui-text` + `--ui-font-caption` + 500；`.ui-chart-value`：`--ui-text` + `--ui-font-base` + 600 + tabular-nums；`.ui-chart-axis`：`--ui-muted` + caption×0.92。SVG `text` 与 HTML 元素同类名通用（`fill` 与 `color` 双写）。
- 网格线 `.ui-chart-grid`（`--ui-border` 55%）、基线 `.ui-chart-baseline`（`--ui-border-strong` 70%），不抢数据墨水。

### Tooltip

- `.ui-chart-tooltip`：液态玻璃（`--ui-lg-fill` + `--ui-lg-filter` + `--ui-lg-inner-glow`/`--ui-lg-shadow` + specular 渐变），绝对定位于 `.ui-chart` 内，`pointer-events: none` 永不拦截指针；组件写 `left/top` 并以 `data-visible="true"`（或 `.is-visible`）切换，淡入 + 微升。
- 内部层级：`.ui-chart-tooltip-title` / `.ui-chart-tooltip-value` / `.ui-chart-tooltip-muted`。数值保持 tabular-nums。
- `prefers-reduced-transparency` 与不支持 `backdrop-filter` 时自动降级 `--ui-surface` 实色。

### 入场与强调

- `.ui-chart-enter`：淡入 + 上浮，时长 `--ui-enter×2.2`，`transform-box: fill-box` 使 SVG 图形绕自身盒变换；逐个错峰用内联 `--ui-chart-delay`（如 `style="--ui-chart-delay: calc(var(--i) * 40ms)"`）。
- 按图形选变体：柱/条 `.ui-chart-enter-grow-y`（scaleY 自基线生长）/ `.ui-chart-enter-grow-x`（scaleX 自左生长）、点/瓣 `.ui-chart-enter-pop`、线/路径 `.ui-chart-enter-draw`（描绘，见微交互章）。
- 交互图形加 `.ui-chart-mark`：悬停图表时同伴降至 50% 不透明，悬停项恢复全亮 + 亮度提升 + specular 描边；`data-dimmed`/`data-active` 供程序化强调。键盘 `:focus-visible` 给 accent 焦点环（`--ui-focus-ring-width/offset`），SVG 图形另加描边与辉光。
- 图例 `.ui-chart-legend` + `.ui-chart-legend-item` + `.ui-chart-legend-swatch`（色块走 `--ui-chart-color`，与系列类同源）；空数据用 `.ui-chart-empty`（虚线框 + muted 文案），不要渲染空白坐标系。
- 动效降级：`prefers-reduced-motion: reduce` 与主题 `data-ui-motion="none"` 下入场/过渡全部关闭，终态直接呈现。

## 微交互（联动 / 锁定 / 十字线 / 图例隔离）

状态类只管呈现，状态归父级持有：多个图表共享同一个 `highlightKey`，任一图悬停/点选某数据键，其余图同键图形 `.ui-chart-highlighted`（描边 + 亮度/饱和提升 + 同色辉光）、异键图形 `.ui-chart-dimmed`（opacity .25 + saturate .6，平滑过渡）。组件把「数据键 → 类名」映射做好即可，不各自维护高亮状态。

```vue
<script setup>
import { ref } from 'vue'
const highlightKey = ref(null)   // 父级共享：跨图联动的唯一事实源
const lockedKey = ref(null)      // 点击锁定，锁定后悬停不再改联动
function onHover(key) { if (!lockedKey.value) highlightKey.value = key }
function onSelect(key) {
  lockedKey.value = lockedKey.value === key ? null : key  // 再点解锁
  highlightKey.value = lockedKey.value
}
</script>
<template>
  <!-- 两图同绑 highlightKey/lockedKey，悬停任一图另一图同步强调 -->
  <ChartA :highlight-key="highlightKey" :locked-key="lockedKey"
          @hover="onHover" @select="onSelect" @leave="onHover(null)" />
  <ChartB :highlight-key="highlightKey" :locked-key="lockedKey"
          @hover="onHover" @select="onSelect" @leave="onHover(null)" />
</template>
```

React 同理：`useState` 持有 `highlightKey/lockedKey`，以 props 下发、`onHover/onSelect` 回调上抛，类名映射不变。

- **锁定下钻**：点击图形加 `.ui-chart-locked`（accent 描边环 + 辉光），并渲染小标记——SVG 图形旁放 `.ui-chart-locked-marker` 圆点（specular 描边），HTML 元素自动获得右上角圆点。锁定期间悬停不改变联动对象，父级据 `lockedKey` 展开明细/下钻面板；Esc 或再点解锁。
- **十字线**：`.ui-chart-crosshair` 容器内放横/竖 `line`（虚线 `4 4`、muted 75%）与 `.ui-chart-crosshair-dot` 焦点圆，`data-visible` 控制淡入淡出，`pointer-events: none`；组件按指针位置写坐标，适合河流/坡度/蜂群的时间或数值追踪。
- **Tooltip 跟随**：加 `.ui-chart-tooltip-follow` 后组件在 `pointermove` 写 `--ui-chart-tooltip-x/y`（已 `@property` 注册为 `<length>`，transform 平滑滑行跟随而非跳格）；不支持 `@property` 的引擎直接定位、无滑行，功能不降级。跟随模式下不要再写 `left/top`。
- **描绘入场**：线/路径加 `.ui-chart-enter .ui-chart-enter-draw` 并设 `pathLength="1"`，`stroke-dashoffset` 自 1 描至 0，`--ui-chart-delay` 错峰多线。
- **数据切换**：同一批图形数据变化时加 `.ui-chart-geometry`，`transform/opacity/fill/stroke` 及几何属性（`x/y/width/height/cx/cy/r`，引擎支持时）平滑过渡；路径 `d` 在 `@supports (d: path(...))` 下过渡（需命令结构一致，否则直接切换）。切换数据不要重播入场动画。
- **图例隔离**：图例项悬停色块放大、文字转 `--ui-text`；点击隔离某系列时该项 `data-isolated="true"`（加粗），其余系列图形加 `.ui-chart-dimmed`、图例项 `data-dimmed="true"`；再点恢复。图例项用 `<button>` 时自带焦点环，键盘可达。

以上过渡在 `prefers-reduced-motion` 与 `data-ui-motion="none"` 下全部关闭，状态类终态（不透明度/描边）仍然生效——降级的是动效，不是信息。

## 不用场景

- **ops 日常监控优先简单图**：值班大盘、告警排查、容量巡检要的是「一眼读数 + 阈值判断」，用既有折线/柱状/指标卡（`UiTrendChart`、`UiMetricBarChart`、`UiSparkAreaChart`、`UiBulletBar` 一类），不要用桑基/河流/玫瑰做日常监控——它们读数慢、阈值线难加、异常定位绕。八图面向复盘、汇报、探索分析等「理解结构」场景。
- 需要精确读数且数据量小：用表格，别用图。
- 只有一两个数值：用指标卡 + delta，别用图。
- 实时高频刷新（秒级）：入场/几何过渡会打架，关动效或用简单图。
- 打印/导出静态图：tooltip 与联动不可用，确保标签与图例自带全部信息。

## 双端引入

图表样式已并入 `core.css`，无需单独引 `charts.css`；先 `tokens.css` 后 `core.css`，再按需单语言包。组件从 core 入口引入（八图组件名以组件文档为准），容器加 `.ui-chart` 类获得本层规范。

Vue：

```vue
<script setup lang="ts">
import { UiTheme } from '@ai-design-system/ui/core'
import '@ai-design-system/ui/tokens.css'
import '@ai-design-system/ui/core.css'
import '@ai-design-system/styles/languages/ios.css'
</script>
<template>
  <UiTheme theme="liquid">
    <div class="ui-chart">
      <!-- 图表组件 / SVG：系列图形加 ui-chart-series-0..5 与 ui-chart-mark，
           入场加 ui-chart-enter，tooltip 用 ui-chart-tooltip -->
      <div class="ui-chart-legend">
        <button class="ui-chart-legend-item">
          <span class="ui-chart-legend-swatch ui-chart-series-0"></span>系列 A
        </button>
      </div>
    </div>
  </UiTheme>
</template>
```

React：

```tsx
import { UiTheme } from '@ai-design-system/react/core'
import '@ai-design-system/react/tokens.css'
import '@ai-design-system/react/core.css'
import '@ai-design-system/styles/languages/ios.css'

export function Report() {
  return (
    <UiTheme theme="liquid">
      <div className="ui-chart">
        {/* 图表组件 / SVG，类名与 Vue 端完全一致 */}
        <div className="ui-chart-empty">暂无数据</div>
      </div>
    </UiTheme>
  )
}
```
