# 36 个微交互：状态反馈与动效设计图鉴

> 来源参考：抖音《36 个微交互：状态反馈与动效设计》及全站工程实践沉淀。  
> 在设计工坊与 `@ai-design-system/*` 组件体系中，微交互不是零散炫技，而是服务于“操作触发—状态反馈—完成/中断恢复”的工程闭环；工程 API、语义图标与液态玻璃细节见 [micro-interactions.md](micro-interactions.md)。

## 一、微交互四问状态机法则

每次向 AI 或前端工程师描述一个微交互组件，先写清以下 4 个状态锚点：

1. **什么操作触发**：点击（Click/Enter）、拖拽（Pointer drag）、悬停聚焦（Hover/Focus-visible）或系统推送（Count/Status 变化）。
2. **经过哪些状态**：例如 `idle → pending/connecting → progress(0–100%) → success`；动画需在 `@media (prefers-reduced-motion: no-preference)` 下运行。
3. **何时算完成**：给出可识别且持久的视觉落点（如对勾描边、划出删除线、按钮变为“已发送/已确认”、印章落定）。
4. **中途打断或失败怎么办**：支持 `cancel` 中断回退、弹性松手归位、以及 `error` 状态原地保留一键 `retry` 入口，绝不卡死在加载中。

---

## 二、36 项微交互完整映射表（01–36）

| 编号 | 名称 | 功能归类 | 四问状态机拆解（触发 → 状态 → 完成 → 打断/降级） | `Craft UI` 落位（Vue / React / CSS） |
| --- | --- | --- | --- | --- |
| 01 | 明暗条 | 加载/状态指示 | 运行态自动轮播 → 3 条依次切换明暗 → 任务结束收敛 → `reduced-motion` 静态三态 | `UiWaveLoader variant="bars"` |
| 02 | 花瓣开关 | 开关切换 | 点击/空格触发 → 花瓣/核心微缩旋转 → 高亮激活态 → 再次点击逆向复位 | `UiSwitch`（配合 `.ui-coin-flip`/主题态） |
| 03 | 磁吸网格 | 导航/选择器 | 指针移动/方向键 → 焦点磁吸靠近 → 吸附对齐网格项 → 离开复位 | `UiMagneticField` / `UiFocusCards` |
| 04 | 扇形卡片 | 卡片/内容展开 | 点击或悬停触发 → 多卡片角度展开 → 展示当前激活卡 → 点击外侧收拢 | `UiFocusCards` / `UiHoverDetailCard` |
| 05 | 黏性导航 | 导航切换 | 点击目标项 → 指示滑块弹性横移 → 落位并更新 `aria-current` → `reduced-motion` 直接切换 | `UiTabs` / `UiBottomNav` / `UiLiquidGlassDock` |
| 06 | 方块呼吸 | 加载/待机状态 | 进入等待态 → 四方块或顶条节奏呼吸 → 结果返回收敛 → `reduced-motion` 静态亮线 | `.ui-breath-strip` / `UiSkeleton` |
| 07 | 弹性开关 | 开关切换 | 点击/拖拽手柄 → 轨道过冲拉伸并回弹 → 切换真值 → 禁用态静止不可点 | `UiSwitch` / `UiPullCordSwitch` / `UiElasticSlider` |
| 08 | 液滴融合 | 动效基础/过渡 | 鼠标悬停/接近 → 相邻囊体高光连接过渡 → 分离恢复独立胶囊 → 触控跳过高光追踪 | `UiLiquidMorphButton` / `UiLiquidActionButton` |
| 09 | 纸飞机发送 | 操作反馈/提交 | 点击发送 → 纸飞机飞行图标切提交中 → 变为“已发送” → 失败停留“点击重试” | `UiActionFeedbackButton variant="send"` |
| 10 | 分档旋钮 | 数值/档位调节 | 拖拽或方向键 → 沿刻度弧阻尼吸附档位 → 实时刷新刻度读数 → 松手锁定最近档 | `UiRotaryDial` / `UiMagneticVernier` |
| 11 | 骨牌传动 | 加载/序列反馈 | 任务激活 → 多柱依次延迟起伏传导 → 任务完成归位 → `paused` 时暂停帧 | `UiWaveLoader variant="bars"` |
| 12 | 卵石评分 | 评分/评级输入 | 悬停预览后点击 → 点位逐级实心高亮并更新计分 → 同分再点可清零 | `UiRatingInput` |
| 13 | 软糖弹块 | 物理/弹性反馈 | 按下容器 → 轻微挤压缩放并回弹 → 松手回归原比例 → 禁用态不形变 | `UiRippleSurface bouncy` |
| 14 | 滑动确认 | 确认/防误触操作 | 沿轨拖至 86%+ 或按右箭头 → 进度铺满并解锁 → 锁定“已确认 ✓” → 未达阈值松手弹回，可重置 | `UiSlideToConfirm` |
| 15 | 收藏书签 | 收藏/点赞反馈 | 点击/空格切换 → 图标弹跳并迸发微粒 → 高亮并计数值+1 → 再点温和取消 | `UiBookmarkToggle`（`bookmark` / `heart` / `star`） |
| 16 | 景深卡组 | 卡片/层叠浏览 | 点击切换/焦点切入 → 前景放大聚焦，后景暗化退后 → 完成视图替换 | `UiFocusCards` + `UiProgressiveBlur` |
| 17 | 菜单变形 | 菜单/图标转换 | 点击菜单按钮 → 三横线旋转压缩 → 变为交叉 `×` 关闭态 → `Escape` 或再点还原 | `.ui-menu-morph[data-open="true"]` |
| 18 | 弹力弦 | 物理/拖拽反馈 | 垂直拉动/拖拽滑块 → 弦线/轨道弧形弹性偏转 → 松手阻尼振荡回弹归零 | `UiPullCordSwitch` / `UiElasticSlider` |
| 19 | 触点涟漪 | 点击/触控反馈 | 指针在面板任意坐标按下 → 同心波纹自坐标扩散 → 520ms 自动淡出清理 DOM | `UiRippleSurface` |
| 20 | 滚动页码 | 分页/轮播指示 | 点击或按左右方向键 → 活跃圆点平滑拉长成胶囊条 → 更新当前页码索引 | `UiPaginationDots` |
| 21 | 下载圆环 | 异步任务/进度反馈 | 点击下载 → 进入 `pending`/`progress` 圆环百分比 → 变为“已完成” → 失败就地转“点击重试”且支持中途 `cancel` | `UiActionFeedbackButton variant="download"` |
| 22 | 图表页签 | 数据展示/Tab切换 | 切换 `D/W/M/Y` 分段页签 → 数据曲线/柱状平滑过渡 → 悬停或方向键激活十字准星读数 | `UiTabs variant="segment"` + `UiSparkAreaChart` |
| 23 | 消息铃铛 | 通知/提醒反馈 | 新消息到达（`count` 递增） → 铃铛左右摆动 + 红点角标更新 → 点击打开通知中心清空 | `UiNotificationBell` + `UiNotificationCenter` |
| 24 | 墨滴开关 | 开关切换 | 点击切换 → 高对比底色晕染反色过渡 → 完成明确开/关辨识 | `UiSwitch`（高对比 `brutal`/`geist` 风格） |
| 25 | 翘板开关 | 开关切换 | 点击 `I / O` 翘板 → 面板绕中轴倾斜明暗切换 → 稳定停留在新状态 | `UiSegmentedControl` / `UiSwitch` |
| 26 | 波形拖头 | 媒体/音频控制 | 播放或拖动进度拖头 → 竖向指针沿波形平移联动标记点 → 暂停定格当前帧 | `UiVideoMarkerBar` + `UiVoiceWaveBar` |
| 27 | 回弹播放 | 媒体/按钮状态 | 点击播放/暂停 → 按钮轻压缩并快速回弹 → 同步切换运行图标 | `UiActionFeedbackButton variant="toggle"` |
| 28 | 弹性搜索 | 输入/展开交互 | 点击放大镜触发钮 → 输入框弹性横向展开并自动聚焦 → 提交或清空白键收起 | `UiExpandableSearch` |
| 29 | 数字滚轮 | 数值步进器 | 增减数值或点击调数 → 各位数字独立垂直滚轮切换至终值 → `aria-live` 报出准确数字 | `UiSlotCounter` / `UiNumberTicker` + `UiNumberInput` |
| 30 | 潮汐进度 | 进度指示 | 任务进度 `0–100%` 更新 → 圆形水位高度平滑涨落 → 满百呈现完成状态 | `.ui-tide-progress` |
| 31 | 半影弧 | 加载指示 | 进入等待态 → 彗星拖尾弧线顺滑旋转 → 结果就绪平滑移除 | `UiWaveLoader variant="orbit"` / `.ui-liquid-btn-spinner` |
| 32 | 磁场点阵 | 空间/悬停反馈 | 指针在面板区域移动 → 邻近坐标产生局部放大与位移牵引 → 移出恢复对称 | `UiMagneticField` + `UiDitherCanvas` |
| 33 | 勾选清单 | 任务/表单交互 | 勾选某行复选框 → 对勾描边并划出文本删除线、弱化对比度、刷新顶部完成计数 → 取消勾选还原 | `UiAnimatedChecklist` |
| 34 | 翻转硬币 | 3D 变换/状态翻转 | 点击切换正反面 → 绕 Y 轴 `180deg` 翻转 → `reduced-motion` 下直接切态 | `.ui-coin-flip[data-flipped="true"]` |
| 35 | 环形菜单 | 菜单展开 | 点击中央触发钮或快捷浮层 → 子动作按钮放射展开 → 点击任一动作或 `Escape` 收拢 | `UiMorphPopover` / `UiCommandDock` |
| 36 | 轨道光点 | 加载/运行状态 | 持续巡检/同步态 → 光点沿圆形/矩形轨道高速巡游 → 完成收敛为静息态 | `UiSignalOrbit` / `UiWaveLoader variant="orbit"` |
