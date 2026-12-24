<script setup lang="ts">
import { computed, inject, ref, type Ref } from "vue";
import {
  UiPanel,
  UiInput,
  UiCombobox,
  UiSelect,
  UiSwitch,
  UiCheckbox,
  UiSlider,
  UiSeparator,
  UiButton,
  UiBadge,
  UiAvatar,
  UiProgress,
  UiTabs,
  UiTable,
  UiStatCard,
  useToast,
  type DesignStyle,
  type ThemePackName,
} from "@ai-design-system/ui";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Search,
  Sparkles,
} from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import {
  CORE_30_COMPONENTS,
  CORE_COMPONENT_PILLARS,
  curatedFlagshipThemes,
  groups,
  navigationTiers,
  type CoreComponentPillar,
} from "../library";
import {
  WORKSHOP_INTENTS,
  getLlmsTxtHref,
  type WorkshopIntentRecipe,
} from "../workshop-context";
import CatalogSearchPanel from "./CatalogSearchPanel.vue";
import {
  demoName,
  demoScope,
  demoEnabled,
  demoFieldError,
  demoSavedMessage,
  demoProgress,
  demoOptions,
  saveDemoSettings,
} from "./demo-state";

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string }];
}>();

const toast = useToast();
const activePack = inject<Ref<string>>("activeThemePack", ref(""));
const activeDesign = inject<Ref<DesignStyle>>("activeVisualLanguage", ref("base"));
const activeMode = inject<Ref<"light" | "dark">>("activeThemeMode", ref("light"));
const applyThemePack = inject<((packId: ThemePackName) => void) | undefined>(
  "applyThemePack",
  undefined,
);
const openCommandPalette = inject<(() => void) | undefined>(
  "openCommandPalette",
  undefined,
);

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

const activePillar = ref<"all" | CoreComponentPillar>("all");
const coreExpanded = ref(false);
const selection = ref("team");
const segment = ref("month");
const holdResult = ref("");
const deLang = ref(false);
const autoSync = ref(true);
const matrixThreshold = ref([68]);
const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const totalCount = catalogCounts.total;
const llmsHref = getLlmsTxtHref();

const filteredCoreComponents = computed(() =>
  activePillar.value === "all"
    ? CORE_30_COMPONENTS
    : CORE_30_COMPONENTS.filter((item) => item.pillar === activePillar.value),
);

const displayedCoreComponents = computed(() =>
  activePillar.value !== "all" || coreExpanded.value
    ? filteredCoreComponents.value
    : filteredCoreComponents.value.slice(0, 10),
);

const pillarLabels: Record<CoreComponentPillar, string> = {
  inputs: "输入",
  choices: "选择",
  navigation: "导航",
  overlays: "浮层",
  data: "数据",
};

function isFlagshipActive(id: ThemePackName, design: DesignStyle, mode: "light" | "dark"): boolean {
  if (activePack.value) return activePack.value === id;
  if (id === "frost-gold") {
    return activeDesign.value === "glass" && activeMode.value === "dark";
  }
  return activeDesign.value === design;
}

function selectFlagship(id: ThemePackName) {
  applyThemePack?.(id);
}

function triggerIntent(intent: WorkshopIntentRecipe) {
  if (intent.pack) {
    applyThemePack?.(intent.pack);
    return;
  }
  if (intent.view && intent.component) {
    emit("navigate", { view: intent.view, component: intent.component });
    return;
  }
  if (intent.view) {
    emit("navigate", intent.view);
  }
}

const matrixRows = [
  { module: "Button / Switch", spec: "胶囊 · 阻尼", state: "对齐", ratio: "100%" },
  { module: "Input / Select", spec: "1px · 焦点环", state: "同步", ratio: "100%" },
  { module: "DataTable / Tabs", spec: "等宽 · 弹性轨", state: "稳态", ratio: "98%" },
];

const directoryTiers = computed(() =>
  navigationTiers.map((tier) => ({
    ...tier,
    items: tier.hubs
      .filter((h) => h.primaryId !== "overview")
      .map((hub) => {
        const subGroups = hub.ids
          .map((id) => groups.find((g) => g.id === id))
          .filter(Boolean);
        const totalDemos = subGroups.reduce((acc, g) => acc + (g?.count ?? 0), 0);
        const subtitle =
          subGroups.length > 1
            ? subGroups.map((g) => g!.label).join(" · ")
            : subGroups[0]?.short || "";
        return {
          id: hub.id,
          primaryId: hub.primaryId,
          label: hub.label,
          subtitle,
          count: totalDemos,
        };
      }),
  })),
);
</script>

<template>
  <div class="overview-exhibition">
    <section class="overview-hero-showcase" aria-label="设计系统导览与旗舰主风格">
      <div class="overview-hero-lead">
        <div class="overview-hero-copy">
          <span class="overview-kicker">OHLao Craft UI</span>
          <h2>先定风格，再取组件</h2>
          <div class="ui-actions overview-hero-actions">
            <UiButton variant="primary" @click="emit('navigate', 'compose')">
              组合器 <ArrowRight :size="15" />
            </UiButton>
            <UiButton variant="secondary" @click="emit('navigate', 'cases')">
              样板 12
            </UiButton>
            <UiButton
              v-if="openCommandPalette"
              variant="ghost"
              @click="openCommandPalette"
            >
              <Search :size="14" /> 指令 <kbd class="topbar-kbd">{{ isMac ? "⌘K" : "Ctrl K" }}</kbd>
            </UiButton>
            <a
              class="demo-llms-link"
              :href="llmsHref"
              target="_blank"
              rel="noopener"
              >llms.txt ↗</a
            >
          </div>
        </div>
        <dl class="overview-telemetry" aria-label="系统核心规模">
          <div>
            <dt>主风格</dt>
            <dd>4<span>/ 12</span></dd>
          </div>
          <div>
            <dt>主力件</dt>
            <dd>30<span>Core</span></dd>
          </div>
          <div>
            <dt>总导出</dt>
            <dd>{{ totalCount }}<span>{{ vueCount }}V · {{ reactCount }}R</span></dd>
          </div>
        </dl>
      </div>

      <div class="overview-intent-bar" role="group" aria-label="按任务意图直达">
        <span class="overview-intent-label">
          <Compass :size="13" aria-hidden="true" /> 意图直达
        </span>
        <div class="overview-intent-pills">
          <button
            v-for="intent in WORKSHOP_INTENTS"
            :key="intent.id"
            type="button"
            class="overview-intent-chip"
            @click="triggerIntent(intent)"
          >
            <strong>{{ intent.label }}</strong>
            <small>{{ intent.meta }}</small>
          </button>
        </div>
      </div>

      <div class="overview-flagship-header">
        <div class="overview-flagship-title">
          <Sparkles :size="14" aria-hidden="true" />
          <span>精选主风格</span>
        </div>
        <a
          href="#compose"
          class="overview-inline-link"
          @click.exact.prevent="emit('navigate', 'compose')"
        >
          全部 12 套风格 <ArrowUpRight :size="13" />
        </a>
      </div>

      <div class="overview-flagship-grid" role="group" aria-label="精选旗舰主风格体验卡">
        <button
          v-for="pack in curatedFlagshipThemes"
          :key="pack.id"
          type="button"
          class="flagship-theme-card"
          :data-pack="pack.id"
          :data-active="isFlagshipActive(pack.id, pack.design, pack.mode) ? 'true' : undefined"
          :aria-pressed="isFlagshipActive(pack.id, pack.design, pack.mode)"
          @click="selectFlagship(pack.id)"
        >
          <div
            class="flagship-specimen"
            :data-pack="pack.id"
            aria-hidden="true"
          >
            <div class="flagship-specimen-chrome">
              <span class="flagship-specimen-dots">
                <i :style="{ background: pack.swatches[1] }" />
                <i :style="{ background: pack.swatches[3] }" />
              </span>
              <span class="flagship-specimen-meta">{{ pack.specimenMeta }}</span>
            </div>
            <div class="flagship-specimen-body">
              <span class="flagship-specimen-glyph">{{ pack.specimenGlyph }}</span>
              <div class="flagship-specimen-Mock">
                <span class="flagship-specimen-line" />
                <span class="flagship-specimen-line is-short" />
                <span
                  class="flagship-specimen-cta"
                  :style="{ background: pack.swatches[1] }"
                />
              </div>
            </div>
          </div>
          <div class="flagship-card-meta">
            <div class="flagship-card-head">
              <strong>{{ pack.label }}</strong>
              <span class="flagship-state-pill">
                <Check
                  v-if="isFlagshipActive(pack.id, pack.design, pack.mode)"
                  :size="11"
                  aria-hidden="true"
                />
                {{ isFlagshipActive(pack.id, pack.design, pack.mode) ? "当前" : "切换" }}
              </span>
            </div>
            <p>{{ pack.craftNote }}</p>
          </div>
        </button>
      </div>
    </section>


    <section class="overview-weight-section" aria-label="视觉重量阶梯示范">
      <div class="overview-section-head">
        <div>
          <h2>视觉重量</h2>
          <p>surface 五阶 + inverse 锚点，一页一个重心；切换上方风格/深浅色，阶梯由主题 token 派生跟随。</p>
        </div>
        <div class="overview-weight-badges" aria-label="状态色">
          <UiBadge tone="success">已对齐</UiBadge>
          <UiBadge tone="warning">待确认</UiBadge>
          <UiBadge tone="danger">已阻断</UiBadge>
          <UiBadge tone="info">同步中</UiBadge>
        </div>
      </div>

      <div class="overview-weight-ladder" role="list" aria-label="surface 阶梯色板">
        <div class="overview-weight-rung" role="listitem" data-rung="sunken">
          <strong>sunken</strong><span>侧栏 / 顶栏锚点档</span>
          <code>--ui-surface-sunken</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="canvas">
          <strong>canvas</strong><span>页面底</span>
          <code>--ui-surface-canvas</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="panel">
          <strong>panel</strong><span>默认卡片</span>
          <code>--ui-surface-panel</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="raised">
          <strong>raised</strong><span>抬升 / 主指标</span>
          <code>--ui-surface-raised</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="inverse">
          <strong>inverse</strong><span>深色锚点 · 一页一个</span>
          <code>--ui-surface-inverse</code>
        </div>
      </div>

      <div class="overview-weight-grid">
        <UiStatCard label="本月调用" value="128,430" delta="+12.4%" delta-tone="success" hint="默认档：panel + 数字权重" />
        <UiStatCard label="活跃工作区" value="42" emphasis="primary" delta="+3" delta-tone="success" hint="primary：raised + 数字强档" />
        <UiStatCard label="待处理告警" value="3" emphasis="inverse" delta="-2" delta-tone="warning" hint="inverse 锚点：全页唯一重心" />
        <UiPanel title="锚点卡" description="emphasis=&quot;inverse&quot;" emphasis="inverse">
          <p class="ui-text-muted">深色锚点承载全页最重要的结论，其余内容退回 panel / canvas。</p>
          <p class="ui-number" data-emphasis="strong">98.6%</p>
        </UiPanel>
      </div>

      <div class="overview-weight-row">
        <div class="overview-weight-text" aria-label="emphasis 文字阶梯">
          <span class="ui-text-strong">strong 标题与结论</span>
          <span class="ui-text-default">default 正文</span>
          <span class="ui-text-muted">muted 次级说明</span>
          <span class="ui-text-faint">faint 占位与装饰</span>
        </div>
        <div class="ui-actions" aria-label="按钮重量阶梯">
          <UiButton variant="primary">主操作</UiButton>
          <UiButton variant="secondary">次操作</UiButton>
          <UiButton variant="outline">描边</UiButton>
          <UiButton variant="ghost">幽灵</UiButton>
        </div>
      </div>
    </section>

    <section class="overview-core30-section" aria-label="Core 30 日常主力组件精选速览">
      <div class="overview-section-head">
        <h2>Core 30 主力件</h2>
        <div class="core30-pillars" role="group" aria-label="按职责筛选主力组件">
          <button
            v-for="pillar in CORE_COMPONENT_PILLARS"
            :key="pillar.id"
            type="button"
            class="core30-pillar-btn"
            :data-active="activePillar === pillar.id ? 'true' : undefined"
            :aria-pressed="activePillar === pillar.id"
            @click="activePillar = pillar.id"
          >
            {{ pillar.label }}
          </button>
        </div>
      </div>

      <div class="core30-grid">
        <a
          v-for="comp in displayedCoreComponents"
          :key="comp.name"
          :href="`#${comp.view}?demo=${encodeURIComponent(comp.name)}`"
          class="core30-card"
          @click.exact.prevent="emit('navigate', { view: comp.view, component: comp.name })"
        >
          <div class="core30-card-top">
            <code>{{ comp.name }}</code>
            <span class="core30-tag">{{ pillarLabels[comp.pillar] }}</span>
          </div>
          <p>{{ comp.summary }}</p>
        </a>
      </div>
      <div v-if="activePillar === 'all'" class="catalog-more-row">
        <UiButton
          size="sm"
          variant="ghost"
          @click="coreExpanded = !coreExpanded"
        >
          {{ coreExpanded ? "收起（仅看前 10 项）" : "展开全部 30 项主力组件" }}
        </UiButton>
      </div>
    </section>

    <section class="overview-live-section" aria-label="核心交互实时联动">
      <div class="overview-section-head">
        <h2>实时工作台</h2>
      </div>

      <div class="overview-grid">
        <UiPanel title="空间配置">
          <div class="form-stack">
            <div class="profile-row">
              <UiAvatar name="OHLAO" fallback="OHLAO" size="sm" color="blue" />
              <div>
                <strong>OHLao Design Studio</strong>
              </div>
              <UiBadge tone="success">已对齐</UiBadge>
            </div>
            <UiInput v-model="demoName" label="工作空间名称" :error="demoFieldError" />
            <div class="two-fields">
              <UiCombobox
                v-model="selection"
                label="空间类型"
                :options="demoOptions"
              />
              <UiSelect
                v-model="demoScope"
                label="访问范围"
                :options="[
                  { value: 'private', label: '仅成员' },
                  { value: 'public', label: '公开可见' },
                ]"
              />
            </div>
            <UiSlider
              v-model="matrixThreshold"
              label="采样精度阈值"
              :min="0"
              :max="100"
              unit="%"
            />
            <div class="overview-toggle-row">
              <UiSwitch v-model="demoEnabled" label="启用活动提醒" />
              <UiCheckbox v-model="autoSync" label="同步主题令牌" />
            </div>
            <UiSeparator />
            <div class="ui-actions">
              <UiButton variant="primary" @click="saveDemoSettings">
                保存设置 <ArrowRight />
              </UiButton>
              <UiButton variant="secondary" @click="emit('navigate', 'forms')">表单</UiButton>
              <UiButton variant="ghost" @click="emit('navigate', 'compose')">组合器</UiButton>
            </div>
            <p v-if="demoSavedMessage" class="demo-result" role="status">
              {{ demoSavedMessage }}
            </p>
          </div>
        </UiPanel>

        <UiPanel title="指标与状态">
          <div class="metric-row" style="margin-top: 0">
            <span class="metric-number">{{ vueCount }}<span>Vue</span></span>
            <div class="overview-badges">
              <UiBadge>React {{ reactCount }}</UiBadge>
              <UiBadge>AA 对比</UiBadge>
            </div>
          </div>
          <UiTabs
            v-model="segment"
            label="用量时段"
            variant="segment"
            :items="[
              { value: 'week', label: '本周' },
              { value: 'month', label: '本月' },
              { value: 'year', label: '本年' },
            ]"
          >
            <template #default="{ value }">
              <div class="overview-mini-flat">
                <div class="overview-mini-card-head">
                  <span class="muted small">
                    {{ value === "week" ? "本周" : value === "month" ? "本月" : "本年" }}采纳率
                  </span>
                  <div class="ui-actions">
                    <UiButton
                      size="sm"
                      variant="ghost"
                      @click="
                        toast.notify({
                          title: '令牌已同步',
                          tone: 'success',
                        })
                      "
                    >
                      触发通知
                    </UiButton>
                    <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overlays')">
                      弹层 <ArrowUpRight />
                    </UiButton>
                  </div>
                </div>
                <UiProgress label="令牌覆盖率" :value="value === 'week' ? 48 : value === 'month' ? demoProgress : 88" />
              </div>
            </template>
          </UiTabs>
          <UiSeparator />
          <UiTable caption="主题控件状态矩阵" class="overview-mini-table">
            <template #head>
              <tr>
                <th scope="col">控件簇</th>
                <th scope="col">特征</th>
                <th scope="col">状态</th>
                <th scope="col">覆盖</th>
              </tr>
            </template>
            <tr v-for="row in matrixRows" :key="row.module">
              <td><strong>{{ row.module }}</strong></td>
              <td class="muted">{{ row.spec }}</td>
              <td><UiBadge>{{ row.state }}</UiBadge></td>
              <td class="overview-num-cell">{{ row.ratio }}</td>
            </tr>
          </UiTable>
        </UiPanel>

        <UiPanel
          style="grid-column: 1 / -1"
          title="多语言折行与长按防误触"
        >
          <div class="ui-actions" style="justify-content: space-between; flex-wrap: wrap">
            <div class="ui-actions">
              <UiButton
                variant="secondary"
                size="sm"
                @click="deLang = !deLang"
              >
                {{ deLang ? "切换中文标签" : "切换德语长译文" }}
              </UiButton>
              <UiButton
                variant="primary"
                @click="holdResult = deLang ? 'Herunterladen und lokale Einstellungen synchronisieren' : '已同步当前设计变量'"
              >
                {{ deLang ? "Herunterladen und lokale Einstellungen synchronisieren" : "邀请成员协同" }}
              </UiButton>
              <UiButton
                variant="danger"
                :hold-duration="1200"
                @hold-confirm="holdResult = '已完成长按确认重置。'"
              >
                按住 1.2 秒清空草稿
              </UiButton>
            </div>
            <p v-if="holdResult" class="demo-result" role="status">
              {{ holdResult }}
            </p>
          </div>
        </UiPanel>

        <CatalogSearchPanel @navigate="emit('navigate', $event)" />
      </div>
    </section>

    <details class="overview-disclosure">
      <summary class="overview-disclosure-summary">
        <span>频道全索引 (9)</span>
        <small>按需展开全部工作台与实验室入口</small>
      </summary>
      <div class="overview-tier-columns" style="margin-top: 12px">
        <div
          v-for="tier in directoryTiers"
          :key="tier.id"
          class="overview-tier-card"
        >
          <div class="overview-tier-head">
            <strong>{{ tier.label }}</strong>
            <span>{{ tier.items.length }} 组</span>
          </div>
          <div class="overview-tier-links">
            <a
              v-for="item in tier.items"
              :key="item.id"
              :href="'#' + item.primaryId"
              class="overview-tier-link"
              @click.exact.prevent="emit('navigate', item.primaryId)"
            >
              <div>
                <strong>{{ item.label }}</strong>
                <small>{{ item.subtitle }}</small>
              </div>
              <span class="overview-tier-count">
                <template v-if="item.count">{{ item.count }}</template>
                <ArrowUpRight :size="13" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </details>
  </div>
</template>
