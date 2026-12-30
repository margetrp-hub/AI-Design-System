<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import "@ai-design-system/styles/effects.css";
import {
  UiTransition,
  UiButton,
  UiSelect,
  UiInput,
  UiPanel,
  UiBadge,
  UiAccordion,
  UiDialog,
  UiProgress,
  UiMotionSurface,
  UiTextScramble,
  UiTextReveal,
  UiNumberTicker,
  UiSpotlight,
  UiMarquee,
  UiAsyncState,
  UiMagneticField,
  UiRippleSurface,
  UiSidebarNav,
  UiSuccessCheck,
  UiFlipGroup,
  UiSortableList,
  UiThemeToggle,
  UiContextMenu,
  UiSwitch,
  UiCheckbox,
  UiIcon,
  UiBottomNav,
  BOTTOM_NAV_KINETIC_VARIANTS,
  type BottomNavItem,
} from "@ai-design-system/ui";
import DemoCard from "./DemoCard.vue";

const preset = ref<"fade" | "slide" | "scale">("slide"),
  shown = ref(true),
  draft = ref("切换和收起后，这段草稿还在"),
  dialog = ref(false),
  accordion = ref<string[]>([]);
const toggle = ref<{ $el: HTMLElement } | null>(null);
const code =
  '<UiButton ref="toggle" @click="shown = !shown">显示 / 收起</UiButton>\n<UiTransition preset="slide" :return-focus="toggle?.$el">\n  <section v-show="shown"><UiInput v-model="draft" label="草稿" /></section>\n</UiTransition>';
const accordionCode = '<UiAccordion v-model="expanded" :items="items" />';
const textEffect = ref<"fade" | "rise" | "blur">("blur"),
  replay = ref(0),
  number = ref(1280),
  marqueePaused = ref(true);
const route = ref("edit"),
  routeDraft = ref("页面来回切换，输入仍保留"),
  routeButton = ref<{ $el: HTMLElement } | null>(null);
const status = ref<"idle" | "pending" | "refreshing" | "success" | "error" | "cancelled">("idle"),
  loaded = ref(false),
  receipt = ref(0);
const coinFlipped = ref(false);
const tidePct = ref(68);
const magneticClicks = ref(0);
const microFilter = ref("全部");
const MICRO_CATALOG: ReadonlyArray<{ id: string; name: string; group: string; target: string }> = [
  { id: "01", name: "明暗条", group: "加载", target: "UiWaveLoader (bars)" },
  { id: "02", name: "花瓣开关", group: "开关", target: "UiSwitch" },
  { id: "03", name: "磁吸网格", group: "空间", target: "UiMagneticField" },
  { id: "04", name: "扇形卡片", group: "导航", target: "UiFocusCards" },
  { id: "05", name: "黏性导航", group: "导航", target: "UiTabs / UiBottomNav" },
  { id: "06", name: "方块呼吸", group: "加载", target: ".ui-breath-strip" },
  { id: "07", name: "弹性开关", group: "开关", target: "UiElasticSlider" },
  { id: "08", name: "液滴融合", group: "按钮", target: "UiLiquidActionButton" },
  { id: "09", name: "纸飞机发送", group: "按钮", target: "UiActionFeedbackButton" },
  { id: "10", name: "分档旋钮", group: "数值", target: "UiRotaryDial" },
  { id: "11", name: "骨牌传动", group: "加载", target: "UiWaveLoader" },
  { id: "12", name: "卵石评分", group: "数值", target: "UiRatingInput" },
  { id: "13", name: "软糖弹块", group: "物理", target: "UiRippleSurface" },
  { id: "14", name: "滑动确认", group: "物理", target: "UiSlideToConfirm" },
  { id: "15", name: "收藏书签", group: "按钮", target: "UiBookmarkToggle" },
  { id: "16", name: "景深卡组", group: "空间", target: "UiProgressiveBlur" },
  { id: "17", name: "菜单变形", group: "导航", target: ".ui-menu-morph" },
  { id: "18", name: "弹力弦", group: "物理", target: "UiPullCordSwitch" },
  { id: "19", name: "触点涟漪", group: "物理", target: "UiRippleSurface" },
  { id: "20", name: "滚动页码", group: "导航", target: "UiPaginationDots" },
  { id: "21", name: "下载圆环", group: "按钮", target: "UiActionFeedbackButton" },
  { id: "22", name: "图表页签", group: "数值", target: "UiSparkAreaChart" },
  { id: "23", name: "消息铃铛", group: "加载", target: "UiNotificationBell" },
  { id: "24", name: "墨滴开关", group: "开关", target: "UiSwitch" },
  { id: "25", name: "翘板开关", group: "开关", target: "UiSegmentedControl" },
  { id: "26", name: "波形拖头", group: "物理", target: "UiVideoMarkerBar" },
  { id: "27", name: "回弹播放", group: "按钮", target: "UiActionFeedbackButton" },
  { id: "28", name: "弹性搜索", group: "导航", target: "UiExpandableSearch" },
  { id: "29", name: "数字滚轮", group: "数值", target: "UiSlotCounter" },
  { id: "30", name: "潮汐进度", group: "加载", target: ".ui-tide-progress" },
  { id: "31", name: "半影弧", group: "加载", target: "UiWaveLoader (orbit)" },
  { id: "32", name: "磁场点阵", group: "空间", target: "UiDitherCanvas" },
  { id: "33", name: "勾选清单", group: "物理", target: "UiAnimatedChecklist" },
  { id: "34", name: "翻转硬币", group: "物理", target: ".ui-coin-flip" },
  { id: "35", name: "环形菜单", group: "导航", target: "UiMorphPopover" },
  { id: "36", name: "轨道光点", group: "加载", target: "UiSignalOrbit" },
];
const microGroups = ["全部", "按钮", "物理", "开关", "导航", "加载", "数值", "空间"];
const visibleMicros = () =>
  microFilter.value === "全部"
    ? MICRO_CATALOG
    : MICRO_CATALOG.filter((m) => m.group === microFilter.value);

let request: AbortController | undefined;
async function load(fail = false) {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  status.value = loaded.value ? "refreshing" : "pending";
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 1400);
      controller.signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new DOMException("取消", "AbortError"));
        },
        { once: true },
      );
    });
    if (fail) throw new Error("演示失败");
    if (request !== controller) return;
    receipt.value++;
    loaded.value = true;
    status.value = "success";
  } catch {
    if (request === controller)
      status.value = controller.signal.aborted ? "cancelled" : "error";
  }
}
onUnmounted(() => request?.abort());
const dailyNav = ref("home");
const kineticNavActive = ref("home");
const kineticNavItems: BottomNavItem[] = [
  { id: "home", label: "首页", icon: "home" },
  { id: "discover", label: "发现", icon: "sparkles" },
  { id: "message", label: "消息", icon: "message", badge: "3" },
  { id: "fav", label: "收藏", icon: "bookmark" },
  { id: "mine", label: "我的", icon: "user" },
];
function cycleKineticNav() {
  const idx = kineticNavItems.findIndex((i) => i.id === kineticNavActive.value);
  kineticNavActive.value = kineticNavItems[(idx + 1) % kineticNavItems.length].id;
}
const dailyCollapsed = ref(false);
const dailyMode = ref<"light" | "dark">("light");
const dailyBadge = ref(3);
const dailyError = ref("");
const dailyEmail = ref("");
const dailySuccess = ref(false);
const dailyItems = ref([
  { id: "a", label: "工作台" },
  { id: "b", label: "智能调控" },
  { id: "c", label: "财务核账" },
  { id: "d", label: "系统设置" },
]);
const dailySort = ref([...dailyItems.value]);
function shuffleDaily() {
  dailyItems.value = [...dailyItems.value].reverse();
}
function submitDaily() {
  if (!dailyEmail.value.includes("@")) {
    dailyError.value = "邮箱格式不正确";
    dailySuccess.value = false;
    return;
  }
  dailyError.value = "";
  dailySuccess.value = true;
}
</script>
<template>
  <section class="motion-examples" aria-label="动效演示">
    <div class="demo-grid">
      <DemoCard
        title="倾斜与磁吸"
        names="UiMotionSurface"
        code='<UiMotionSurface effect="tilt"><UiPanel title="作品预览">你的内容</UiPanel></UiMotionSurface>'
      >
        <div class="motion-surface-samples">
          <UiMotionSurface effect="tilt">
            <UiPanel title="随指针微倾" />
          </UiMotionSurface>
          <UiMotionSurface effect="magnetic">
            <UiButton variant="primary" @click="magneticClicks++">
              轻量磁吸 ↗{{ magneticClicks ? ` (${magneticClicks})` : "" }}
            </UiButton>
          </UiMotionSurface>
        </div>
      </DemoCard>
      <DemoCard
        title="字符解码"
        names="UiTextScramble"
        code='<UiTextScramble text="DESIGN IN MOTION" :replay="replay" />'
      >
        <h2 class="motion-display">
          <UiTextScramble text="DESIGN IN MOTION" :replay="replay" />
        </h2>
        <UiButton @click="replay++">重播字符解码</UiButton>
      </DemoCard>
      <DemoCard
        title="文字显现"
        names="UiTextReveal"
        code='<UiTextReveal text="让细节自然出现" effect="blur" by="character" :replay="replay" />'
      >
        <div class="form-stack">
          <UiSelect
            v-model="textEffect"
            label="文字动画"
            :options="[
              { value: 'blur', label: '模糊渐显' },
              { value: 'rise', label: '逐字上浮' },
              { value: 'fade', label: '逐字淡入' },
            ]"
          />
          <h2 class="motion-display">
            <UiTextReveal
              text="让细节自然出现。"
              :effect="textEffect"
              by="character"
              :replay="replay"
            />
          </h2>
          <UiButton @click="replay++">重播文字动画</UiButton>
        </div>
      </DemoCard>
      <DemoCard
        title="数值过渡"
        names="UiNumberTicker"
        code='<UiNumberTicker :value="amount" :decimals="2" label="示例数值" />'
      >
        <div class="form-stack">
          <div class="motion-display">
            <UiNumberTicker :value="number" :decimals="2" label="示例数值" />
          </div>
          <div class="ui-actions">
            <UiButton @click="number += 238.5">增加示例数值</UiButton>
            <UiButton @click="number = 1280">还原示例数值</UiButton>
          </div>
        </div>
      </DemoCard>
      <DemoCard
        title="指针与焦点光斑"
        names="UiSpotlight"
        code='<UiSpotlight label="功能介绍"><UiButton>查看功能</UiButton></UiSpotlight>'
      >
        <UiSpotlight label="光斑预览">
          <h3>焦点跟随</h3>
          <UiButton @click="dialog = true">打开光斑示例详情</UiButton>
        </UiSpotlight>
      </DemoCard>
      <DemoCard
        title="可暂停跑马灯"
        names="UiMarquee"
        code='<UiMarquee v-model:paused="paused" label="能力展示" :items="items" />'
      >
        <UiMarquee
          v-model:paused="marqueePaused"
          label="组件能力展示"
          :items="['Typography · 字体', 'Material · 材质', 'Layout · 布局', 'Motion · 动效', 'Color · 配色']"
        />
      </DemoCard>
      <DemoCard
        title="页面切换保草稿"
        names="UiTransition"
        code='<UiTransition preset="page" mode="out-in"><section :key="route">页面内容</section></UiTransition>'
      >
        <div class="form-stack">
          <div class="ui-actions">
            <UiButton ref="routeButton" :aria-pressed="route === 'edit'" @click="route = 'edit'">编辑页</UiButton>
            <UiButton :aria-pressed="route === 'preview'" @click="route = 'preview'">预览页</UiButton>
          </div>
          <div class="motion-page-slot">
            <UiTransition preset="page" mode="out-in" :return-focus="routeButton?.$el">
              <section v-if="route === 'edit'" key="edit" aria-label="页面编辑">
                <UiInput v-model="routeDraft" label="页面草稿" />
              </section>
              <section v-else key="preview" aria-label="页面预览">
                <h3>预览内容</h3>
                <p>{{ routeDraft }}</p>
                <UiButton @click="route = 'edit'">返回继续编辑</UiButton>
              </section>
            </UiTransition>
          </div>
        </div>
      </DemoCard>
      <DemoCard
        title="异步加载与重试"
        names="UiAsyncState"
        code='<UiAsyncState :status="status" label="内容加载" :retain-content="hasData" cancellable @cancel="abort" @retry="load"><YourContent /></UiAsyncState>'
      >
        <div class="form-stack">
          <div class="ui-actions">
            <UiButton @click="load()">{{ loaded ? "刷新演示内容" : "开始演示加载" }}</UiButton>
            <UiButton @click="load(true)">演示失败</UiButton>
          </div>
          <div style="min-height: 92px">
            <UiAsyncState
              :status="status"
              label="演示内容加载"
              :retain-content="loaded"
              cancellable
              @cancel="request?.abort()"
              @retry="load()"
            >
              <div v-if="loaded" class="motion-result">
                已完成 {{ receipt }} 次演示加载
              </div>
              <div v-else class="motion-result muted small">就绪</div>
            </UiAsyncState>
          </div>
        </div>
      </DemoCard>
    </div>

    <div class="demo-grid">
      <DemoCard title="进出过渡" names="UiTransition" :code="code">
        <div class="form-stack">
          <UiSelect
            v-model="preset"
            label="过渡方式"
            :options="[
              { value: 'fade', label: '淡入淡出' },
              { value: 'slide', label: '轻移出现' },
              { value: 'scale', label: '轻量缩放' },
            ]"
          />
          <div class="ui-actions">
            <UiButton
              ref="toggle"
              :aria-expanded="shown"
              aria-controls="motion-content"
              @click="shown = !shown"
              >{{ shown ? "收起内容" : "显示内容" }}</UiButton
            ><UiBadge>{{ shown ? "显示" : "收起" }}</UiBadge>
          </div>
          <div class="motion-content-slot">
            <UiTransition :preset="preset" :return-focus="toggle?.$el">
              <section
                v-show="shown"
                id="motion-content"
                aria-label="可切换内容"
              >
                <UiPanel color="blue" title="保留上下文">
                  <div class="form-stack">
                    <UiInput v-model="draft" label="过渡中的草稿" />
                    <UiButton @click="shown = false">从内容内收起</UiButton>
                  </div>
                </UiPanel>
              </section>
            </UiTransition>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="折叠与对话框"
        names="UiAccordion · UiDialog"
        :code="accordionCode"
      >
        <div class="form-stack">
          <UiAccordion
            v-model="accordion"
            :items="[
              {
                value: 'detail',
                title: '展开详情',
                description: '高度随内容变化；图标同步表示展开状态。',
              },
              {
                value: 'notes',
                title: '减少动态',
                description: '自动降级为瞬时切换。',
              },
            ]"
          />
          <UiDialog v-model:open="dialog" title="动效与焦点一起完成">
            <template #trigger><UiButton>打开动效对话框</UiButton></template>
            <UiInput v-model="draft" label="弹层中的草稿" />
            <template #footer><UiButton @click="dialog = false">完成查看</UiButton></template>
          </UiDialog>
          <UiProgress label="未知时长的工作" />
        </div>
      </DemoCard>

      <DemoCard
        class="settings-demo-card"
        title="磁力场、涟漪与潮汐"
        names="UiMagneticField · UiRippleSurface · .ui-breath-strip"
        :recommended-designs="['ios', 'glass', 'atelier']"
        :code="`<UiMagneticField tilt><UiButton>磁吸响应</UiButton></UiMagneticField>\n<UiRippleSurface bouncy>触点涟漪</UiRippleSurface>`"
      >
        <div class="form-stack">
          <div class="ui-actions">
            <UiMagneticField tilt>
              <UiButton variant="primary" @click="tidePct = tidePct >= 92 ? 24 : tidePct + 22">
                磁吸 · 调水位
              </UiButton>
            </UiMagneticField>
            <button
              type="button"
              class="ui-coin-flip ui-button"
              data-variant="secondary"
              :data-flipped="coinFlipped ? 'true' : undefined"
              :aria-pressed="coinFlipped"
              @click="coinFlipped = !coinFlipped"
            >
              <span :style="coinFlipped ? { display: 'inline-block', transform: 'rotateY(180deg)' } : undefined">
                {{ coinFlipped ? "背面" : "翻转徽章" }}
              </span>
            </button>
            <button
              type="button"
              class="ui-tide-progress"
              :style="{ '--ui-tide-p': `${tidePct}%`, cursor: 'pointer' }"
              aria-label="点击切换潮汐进度示例"
              @click="tidePct = tidePct >= 92 ? 24 : tidePct + 22"
            >
              <span class="ui-tide-progress-fill" aria-hidden="true" />
              <span style="position: relative; z-index: 1" class="ui-tabular-nums">{{ tidePct }}%</span>
            </button>
          </div>
          <UiRippleSurface bouncy>
            <div class="ui-breath-strip" data-tone="info" style="padding-top: 6px">
              <strong>触点涟漪表面</strong>
            </div>
          </UiRippleSurface>
        </div>
      </DemoCard>
    </div>

    <details class="overview-disclosure">
      <summary class="overview-disclosure-summary">
        <span>微交互映射索引 (36)</span>
        <small>按需展开全部微交互组件对应表</small>
      </summary>
      <div class="form-stack" style="margin-top: 12px">
        <div class="ui-actions" role="group" aria-label="按微交互分类筛选">
          <UiButton
            v-for="g in microGroups"
            :key="g"
            size="sm"
            :variant="microFilter === g ? 'primary' : 'ghost'"
            :aria-pressed="microFilter === g"
            @click="microFilter = g"
          >
            {{ g }}
          </UiButton>
        </div>
        <div class="demo-grid">
          <div
            v-for="item in visibleMicros()"
            :key="item.id"
            style="padding: 10px 12px; border: 1px solid var(--ui-border); border-radius: var(--ui-radius); background: var(--ui-surface); display: flex; align-items: center; justify-content: space-between; gap: 8px"
          >
            <strong>{{ item.id }} · {{ item.name }}</strong>
            <code style="font-size: 11px">{{ item.target }}</code>
          </div>
        </div>
      </div>
    </details>
      <DemoCard
        title="10 款动效底部导航 · Kinetic Bottom Nav"
        names="UiBottomNav (expand-pill / notch-island / elastic-line / frosted-lens / flip-tile / orbit-center / drawer-bookmark / spotlight / split-island / ink-metaball)"
        code="<UiBottomNav v-model=&quot;active&quot; :items=&quot;items&quot; variant=&quot;notch-island&quot; />"
      >
        <div style="display: grid; gap: 14px">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap">
            <div style="display: flex; gap: 6px; flex-wrap: wrap">
              <UiButton
                v-for="tab in kineticNavItems"
                :key="tab.id"
                size="sm"
                :variant="kineticNavActive === tab.id ? 'primary' : 'ghost'"
                @click="kineticNavActive = tab.id"
              >
                {{ tab.label }}
              </UiButton>
            </div>
            <UiButton size="sm" variant="secondary" @click="cycleKineticNav">同步切换下一项</UiButton>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px">
            <div
              v-for="meta in BOTTOM_NAV_KINETIC_VARIANTS"
              :key="meta.id"
              style="display: grid; gap: 10px; padding: 14px; border: 1px solid var(--ui-border); border-radius: var(--ui-panel-radius); background: var(--ui-canvas)"
            >
              <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px">
                <strong style="font-size: 13px">{{ meta.index }} · {{ meta.name }}</strong>
                <code style="font-size: 11px; color: var(--ui-muted)">{{ meta.id }}</code>
              </div>
              <UiBottomNav
                v-model="kineticNavActive"
                :items="kineticNavItems"
                :variant="meta.id"
                :label="`${meta.name} 演示`"
              />
            </div>
          </div>
        </div>
      </DemoCard>
      <DemoCard title="日常微交互" names="UiSidebarNav / UiSuccessCheck / UiFlipGroup / UiSortableList / UiThemeToggle / UiContextMenu" code="UiSidebarNav icon + iconMotion + collapsed">
        <div style="display:grid;gap:16px">
          <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">
            <UiSidebarNav v-model:active-id="dailyNav" :collapsed="dailyCollapsed" label="日常导航演示" :items="[
              { id: 'home', label: '工作台', icon: '◈', iconMotion: 'swing' },
              { id: 'auto', label: '智能调控', icon: '✦', iconMotion: 'twinkle', badge: dailyBadge },
              { id: 'chart', label: '经营分析', icon: '↗', iconMotion: 'rise' },
              { id: 'shield', label: '安全防护', icon: '⛨', iconMotion: 'wiggle' },
              { id: 'bot', label: '分组运营', icon: '◎', iconMotion: 'bounce' },
            ]" />
            <div style="display:grid;gap:10px">
              <UiButton size="sm" @click="dailyCollapsed = !dailyCollapsed">{{ dailyCollapsed ? "展开侧栏" : "折叠侧栏" }}</UiButton>
              <UiButton size="sm" @click="dailyBadge++">未读 +1（徽章 pop）</UiButton>
              <div style="display:flex;gap:8px;align-items:center"><UiThemeToggle v-model="dailyMode" /><span>{{ dailyMode }}</span></div>
              <UiSuccessCheck :key="String(dailySuccess)" v-if="dailySuccess" />
            </div>
          </div>
          <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap">
            <UiInput v-model="dailyEmail" label="邮箱" :error="dailyError" placeholder="you@example.com" />
            <UiButton variant="primary" :success="dailySuccess" @click="submitDaily">{{ dailySuccess ? "已提交" : "提交" }}</UiButton>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div>
              <UiButton size="sm" @click="shuffleDaily">反转列表（FLIP）</UiButton>
              <UiFlipGroup :items="dailyItems" style="display:grid;gap:6px;margin-top:8px">
                <template #default="{ item }"><div style="padding:8px 10px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-surface)">{{ item.label }}</div></template>
              </UiFlipGroup>
            </div>
            <UiSortableList v-model:items="dailySort" label="拖拽排序演示" />
          </div>
          <UiContextMenu :items="[{ id: 'open', label: '打开', shortcut: 'Enter' }, { id: 'rename', label: '重命名', shortcut: 'F2' }, { id: 'delete', label: '删除', danger: true }]">
            <div style="padding:18px;border:1px dashed var(--ui-border);border-radius:12px;text-align:center">在此区域右键试试 UiContextMenu</div>
          </UiContextMenu>
          <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
            <UiIcon v-for="n in ['home','task','book','sparkles','gauge','activity','search','settings','bell','folder','chart','shield','bot','key','layers','receipt','server','grid','message','calendar']" :key="n" :name="n" :size="26" />
          </div>
          <div class="ui-liquid-glass" style="padding:20px">
            <strong>液态玻璃</strong>
            <p style="margin:6px 0 0;color:var(--ui-muted)">边缘高光 · 折射透色 · 内高光 · 连续圆角 · 柔影（.ui-liquid-glass）</p>
          </div>
          <div style="display:flex;gap:18px;align-items:center">
            <UiSwitch label="弹性开关" />
            <UiCheckbox label="对勾描出" />
          </div>
        </div>
      </DemoCard>
  </section>
</template>
