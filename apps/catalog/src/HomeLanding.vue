<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref, type Ref } from "vue";
import {
  THEME_PACKS,
  UiBadge,
  UiButton,
  UiCopyButton,
  UiLiveSpreadChart,
  UiNumberInput,
  UiPinInput,
  UiRollingNumber,
  UiSegmentedControl,
  UiSlider,
  UiSwitch,
  UiTheme,
  type DesignStyle,
  type ThemePackName,
} from "@ai-design-system/ui";
import UiLens from "../../../packages/ui/src/motion/UiLens.vue";
import { Check, Moon, Sun } from "@lucide/vue";
import release from "../../../package.json";
import { catalogCounts } from "./catalog-meta";
import { CORE_30_COMPONENTS, curatedFlagshipThemes, groups } from "./library";
import { getLlmsTxtHref, workshopFramework } from "./workshop-context";
import { prefetchCatalogIndex } from "./GlobalCommandPalette.vue";
import type { CatalogIndexItem } from "./examples/CatalogSearchPanel.vue";
import ComponentThumbnail from "./examples/ComponentThumbnail.vue";

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
  toggleMode: [];
  resetAppearance: [];
}>();

const activePack = inject<Ref<string>>("activeThemePack", ref(""));
const activeDesign = inject<Ref<DesignStyle>>("activeVisualLanguage", ref("base"));
const activeMode = inject<Ref<"light" | "dark">>("activeThemeMode", ref("light"));
const applyThemePack = inject<((packId: ThemePackName) => void) | undefined>(
  "applyThemePack",
  undefined,
);

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const totalCount = catalogCounts.total;
const themePackCount = Object.keys(THEME_PACKS).length;
const templateCount = groups.find((g) => g.id === "cases")?.count ?? 12;
const isLiquidDesign = computed(() => activeDesign.value === "ios");
const isGlassTheme = computed(
  () => activeDesign.value === "ios" || activeDesign.value === "glass",
);
const llmsHref = getLlmsTxtHref();

/* Dynamic pointer-tracked specular light for Liquid Glass Stage */
const stageFrameEl = ref<HTMLElement | null>(null);
let stageLightRaf = 0;
let stageLightX = 35;
let stageLightY = 0;

function onStagePointerMove(event: PointerEvent) {
  if (!isLiquidDesign.value || event.pointerType === "touch") return;
  const el = stageFrameEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  stageLightX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  stageLightY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
  if (!stageLightRaf) {
    stageLightRaf = window.requestAnimationFrame(() => {
      stageLightRaf = 0;
      el.style.setProperty("--ui-light-x", `${stageLightX.toFixed(1)}%`);
      el.style.setProperty("--ui-light-y", `${stageLightY.toFixed(1)}%`);
    });
  }
}

function onStagePointerLeave() {
  if (stageLightRaf) {
    window.cancelAnimationFrame(stageLightRaf);
    stageLightRaf = 0;
  }
  const el = stageFrameEl.value;
  if (!el) return;
  el.style.setProperty("--ui-light-x", "30%");
  el.style.setProperty("--ui-light-y", "0%");
}

onUnmounted(() => {
  if (stageLightRaf) {
    window.cancelAnimationFrame(stageLightRaf);
    stageLightRaf = 0;
  }
});

const cliCommand = computed(
  () => `npx ohlao-craft-ui brief --framework ${workshopFramework.value}`,
);

/* === Live Hero Interactive Stage State === */
const stagePeriod = ref<string | number>("live");
const stageThreshold = ref<number[]>([72]);
const stageSeats = ref<number | undefined>(16);
const stageAurora = ref(true);
const stagePin = ref<string[]>(["3", "8", "", ""]);
const stageBonus = ref(0);

const stagePeriodOptions = [
  { value: "live", label: "实时" },
  { value: "7d", label: "7 日" },
  { value: "30d", label: "30 日" },
];

const SPREAD_SERIES: Record<
  string,
  Array<{ label: string; primary: number; secondary: number }>
> = {
  live: [
    { label: "10:00", primary: 148, secondary: 102 },
    { label: "12:00", primary: 192, secondary: 124 },
    { label: "14:00", primary: 226, secondary: 142 },
    { label: "16:00", primary: 204, secondary: 136 },
    { label: "18:00", primary: 268, secondary: 158 },
  ],
  "7d": [
    { label: "周一", primary: 164, secondary: 118 },
    { label: "周三", primary: 218, secondary: 138 },
    { label: "周五", primary: 254, secondary: 156 },
    { label: "周六", primary: 232, secondary: 148 },
    { label: "周日", primary: 286, secondary: 168 },
  ],
  "30d": [
    { label: "W1", primary: 180, secondary: 126 },
    { label: "W2", primary: 224, secondary: 144 },
    { label: "W3", primary: 262, secondary: 160 },
    { label: "W4", primary: 312, secondary: 184 },
    { label: "今日", primary: 344, secondary: 196 },
  ],
};

const liveSpreadPoints = computed(() => {
  const base = SPREAD_SERIES[String(stagePeriod.value)] ?? SPREAD_SERIES.live;
  const factor = (stageThreshold.value[0] ?? 72) / 72;
  const seatOffset = ((stageSeats.value ?? 16) - 16) * 2;
  return base.map((pt) => ({
    label: pt.label,
    primary: Math.max(40, Math.round(pt.primary * factor + seatOffset)),
    secondary: Math.max(30, Math.round(pt.secondary * (0.85 + factor * 0.15))),
  }));
});

const liveThroughput = computed(() => {
  const periodBase =
    stagePeriod.value === "30d" ? 3420 : stagePeriod.value === "7d" ? 2180 : 1486;
  const threshDelta = ((stageThreshold.value[0] ?? 72) - 50) * 14;
  const seatDelta = (stageSeats.value ?? 16) * 18;
  return Math.max(120, periodBase + threshDelta + seatDelta + stageBonus.value);
});

const activeStyleLabel = computed(() => {
  const matched = curatedFlagshipThemes.find((t) =>
    isFlagshipActive(t.id, t.design, t.mode),
  );
  return matched ? matched.label : activeDesign.value === "base" ? "静序 · 默认" : activeDesign.value;
});

function pulseMetric() {
  stageBonus.value += 128;
}

/* === Flagship Style Switcher === */
const SHORT_PACK_LABEL: Record<string, string> = {
  paper: "素构",
  liquid: "液态",
  "frost-gold": "黑金",
  ink: "墨界",
};

function isFlagshipActive(
  id: ThemePackName,
  design: DesignStyle,
  mode: "light" | "dark",
): boolean {
  if (activePack.value) return activePack.value === id;
  if (id === "frost-gold") {
    return activeDesign.value === "glass" && activeMode.value === "dark";
  }
  return activeDesign.value === design && activeMode.value === mode;
}

const isDefaultCalmActive = computed(
  () => !activePack.value && activeDesign.value === "base",
);

function selectFlagship(id: ThemePackName) {
  applyThemePack?.(id);
}

function selectDefaultCalm() {
  if (isDefaultCalmActive.value) return;
  emit("resetAppearance");
}

function resolveGalleryTag(name: string, domain: string, layer: string): string {
  if (CORE_30_SET.has(name)) return "Core";
  if (layer === "ai" || domain === "ai") return "AI";
  if (["data", "kinetic"].includes(domain)) return "图表";
  if (["shell", "layout", "workbench", "ops", "maas", "billing", "governance", "platform"].includes(domain)) {
    return "工作台";
  }
  if (layer === "effects" || ["motion", "effects", "media", "studio"].includes(domain)) {
    return "动效";
  }
  return "控件";
}

/* === Visual Component Gallery === */
type GalleryTab = "featured" | "inputs" | "charts" | "ai" | "shell" | "motion";

interface GalleryCardItem {
  name: string;
  domain: string;
  layer: string;
  tag: string;
}

const FEATURED_NAMES = [
  "UiSwitch",
  "UiSegmentedControl",
  "UiSlider",
  "UiNumberInput",
  "UiPinInput",
  "UiSankeyChart",
  "UiLiveSpreadChart",
  "UiHeatmapCalendar",
  "UiReleasePipelineCard",
  "UiMetricBentoCard",
  "UiAgentShell",
  "UiCommand",
] as const;

const CORE_30_SET = new Set(CORE_30_COMPONENTS.map((c) => c.name));
const activeGalleryTab = ref<GalleryTab>("featured");
const indexItems = ref<CatalogIndexItem[]>([]);

onMounted(async () => {
  indexItems.value = (await prefetchCatalogIndex()) as CatalogIndexItem[];
});

const reactNameSet = computed(() => {
  const set = new Set<string>();
  for (const item of indexItems.value) {
    if (item.framework === "react") set.add(item.name);
  }
  return set;
});

const allUniqueVueComponents = computed<GalleryCardItem[]>(() => {
  const seen = new Set<string>();
  const list: GalleryCardItem[] = [];
  for (const item of indexItems.value) {
    if (item.framework !== "vue" || seen.has(item.name)) continue;
    seen.add(item.name);
    list.push({
      name: item.name,
      domain: item.domain,
      layer: item.layer,
      tag: resolveGalleryTag(item.name, item.domain, item.layer),
    });
  }
  return list;
});

const vueComponentMap = computed(() => {
  const map = new Map<string, GalleryCardItem>();
  for (const item of allUniqueVueComponents.value) {
    map.set(item.name, item);
  }
  return map;
});

const FALLBACK_FEATURED: GalleryCardItem[] = FEATURED_NAMES.map((name) => {
  const domain = name.includes("Chart") ? "data" : "primitives";
  const layer = name.includes("Agent") ? "ai" : "core";
  return {
    name,
    domain,
    layer,
    tag: resolveGalleryTag(name, domain, layer),
  };
});

const galleryTabs: ReadonlyArray<{ id: GalleryTab; label: string }> = [
  { id: "featured", label: "精选" },
  { id: "inputs", label: "输入与表单" },
  { id: "charts", label: "数据与图表" },
  { id: "ai", label: "AI & Agent" },
  { id: "shell", label: "工作台与布局" },
  { id: "motion", label: "动效与媒体" },
];

const visibleGallery = computed<GalleryCardItem[]>(() => {
  const all = allUniqueVueComponents.value;
  if (!all.length) return FALLBACK_FEATURED;
  const pickByOrder = (names: readonly string[]) =>
    names
      .map((n) => vueComponentMap.value.get(n))
      .filter((x): x is GalleryCardItem => Boolean(x));

  const prioritize = (items: GalleryCardItem[], priority: readonly string[]) => {
    const rank = new Map(priority.map((n, i) => [n, i]));
    return [...items]
      .sort((a, b) => {
        const ra = rank.get(a.name) ?? 999;
        const rb = rank.get(b.name) ?? 999;
        return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
      })
      .slice(0, 12);
  };

  switch (activeGalleryTab.value) {
    case "featured":
      return pickByOrder(FEATURED_NAMES);
    case "inputs":
      return prioritize(
        all.filter((c) => ["forms", "advanced", "navigation"].includes(c.domain)),
        [
          "UiSwitch",
          "UiSegmentedControl",
          "UiSlider",
          "UiNumberInput",
          "UiTagsInput",
          "UiPinInput",
          "UiButton",
          "UiInput",
          "UiSelect",
          "UiCombobox",
          "UiDateRangePicker",
          "UiCommand",
        ],
      );
    case "charts":
      return prioritize(
        all.filter((c) => ["data", "kinetic"].includes(c.domain)),
        [
          "UiSankeyChart",
          "UiHeatmapCalendar",
          "UiBeeswarmChart",
          "UiSlopeChart",
          "UiBulletChart",
          "UiTreemapChart",
          "UiRiverChart",
          "UiRoseChart",
          "UiLiveSpreadChart",
          "UiTactileDumbbell",
          "UiWaterfallBridge",
          "UiMetricBentoCard",
        ],
      );
    case "ai":
      return all.filter((c) => c.layer === "ai" || c.domain === "ai").slice(0, 12);
    case "shell":
      return all
        .filter((c) =>
          ["shell", "layout", "workbench", "ops", "maas", "billing", "governance", "platform"].includes(
            c.domain,
          ),
        )
        .slice(0, 12);
    case "motion":
      return all
        .filter(
          (c) =>
            c.layer === "effects" ||
            ["motion", "effects", "media", "studio"].includes(c.domain),
        )
        .slice(0, 12);
    default:
      return pickByOrder(FEATURED_NAMES);
  }
});

const TEMPLATE_SHOWCASE = [
  { id: "cases", title: "SaaS 控制台", meta: "高密表格 / 乐观撤销", target: "cases" },
  { id: "agent", title: "AI Agent 工作台", meta: "三态外壳 / 计划审批", target: "agent" },
  { id: "data", title: "经营分析大屏", meta: "桑基流向 / 实时曲线", target: "data" },
  { id: "controls", title: "六控件精工坊", meta: "阻尼滑块 / 物理回弹", target: "controls" },
] as const;

const SURFACE_RUNGS = [
  { id: "sunken", label: "sunken", token: "--ui-surface-sunken" },
  { id: "canvas", label: "canvas", token: "--ui-surface-canvas" },
  { id: "panel", label: "panel", token: "--ui-surface-panel" },
  { id: "raised", label: "raised", token: "--ui-surface-raised" },
  { id: "inverse", label: "inverse", token: "--ui-surface-inverse" },
] as const;

function openComponentPage(name: string) {
  emit("navigate", { view: "component", component: name, page: true });
}
</script>

<template>
  <div class="home-page">
    <!-- Sculptural High-Contrast Liquid Ribbon Artwork so UiLens Refraction Physically Bends Lines -->
    <div v-if="isLiquidDesign" class="home-liquid-wallpaper" aria-hidden="true">
      <svg
        class="home-liquid-svg"
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="hlw-ribbon-a" x1="8%" y1="0%" x2="92%" y2="85%">
            <stop offset="0%" stop-color="var(--ui-info)" stop-opacity="0.72" />
            <stop offset="48%" stop-color="var(--ui-accent)" stop-opacity="0.62" />
            <stop offset="100%" stop-color="var(--ui-category-teal-solid)" stop-opacity="0.66" />
          </linearGradient>
          <linearGradient id="hlw-ribbon-b" x1="95%" y1="5%" x2="12%" y2="95%">
            <stop offset="0%" stop-color="var(--ui-category-violet-solid)" stop-opacity="0.58" />
            <stop offset="52%" stop-color="var(--ui-accent)" stop-opacity="0.56" />
            <stop offset="100%" stop-color="var(--ui-info)" stop-opacity="0.64" />
          </linearGradient>
          <linearGradient id="hlw-ribbon-c" x1="0%" y1="80%" x2="100%" y2="15%">
            <stop offset="0%" stop-color="var(--ui-category-teal-solid)" stop-opacity="0.62" />
            <stop offset="50%" stop-color="var(--ui-info)" stop-opacity="0.5" />
            <stop offset="100%" stop-color="var(--ui-category-rose-solid)" stop-opacity="0.44" />
          </linearGradient>
          <linearGradient id="hlw-edge" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--ui-surface)" stop-opacity="0.92" />
            <stop offset="50%" stop-color="var(--ui-info)" stop-opacity="0.55" />
            <stop offset="100%" stop-color="var(--ui-surface)" stop-opacity="0.75" />
          </linearGradient>
        </defs>
        <!-- Sweeping Apple-Tahoe style glossy sculptural wave forms passing directly behind glass edges -->
        <path
          d="M-80 210 C220 20, 480 420, 790 230 C1060 65, 1280 250, 1540 90 L1540 340 C1280 480, 1020 280, 740 440 C430 615, 200 280, -80 420 Z"
          fill="url(#hlw-ribbon-a)"
        />
        <path
          d="M-60 540 C260 360, 560 720, 910 490 C1160 325, 1340 490, 1520 350 L1520 590 C1300 720, 1090 540, 820 710 C510 905, 230 600, -60 760 Z"
          fill="url(#hlw-ribbon-b)"
        />
        <path
          d="M180 -60 C420 140, 620 40, 880 260 C1140 480, 1320 380, 1520 620 L1520 740 C1260 520, 1080 610, 810 380 C550 160, 340 250, 80 40 Z"
          fill="url(#hlw-ribbon-c)"
          opacity="0.65"
        />
        <!-- Crisp high-contrast optical specular contour lines that visibly bend & split inside UiLens bezels -->
        <path
          d="M-80 210 C220 20, 480 420, 790 230 C1060 65, 1280 250, 1540 90"
          stroke="url(#hlw-edge)"
          stroke-width="2.5"
        />
        <path
          d="M-80 420 C200 280, 430 615, 740 440 C1020 280, 1280 480, 1540 340"
          stroke="url(#hlw-edge)"
          stroke-width="2"
          opacity="0.85"
        />
        <path
          d="M-60 540 C260 360, 560 720, 910 490 C1160 325, 1340 490, 1520 350"
          stroke="url(#hlw-edge)"
          stroke-width="2.2"
          opacity="0.82"
        />
        <circle cx="720" cy="210" r="240" stroke="var(--ui-surface)" stroke-opacity="0.45" stroke-width="1.5" />
        <circle cx="1160" cy="540" r="290" stroke="var(--ui-info)" stroke-opacity="0.38" stroke-width="1.5" />
        <circle cx="280" cy="680" r="210" stroke="var(--ui-accent)" stroke-opacity="0.34" stroke-width="1.5" />
      </svg>
    </div>

    <!-- Ambient Orbs for Frost Glass Themes -->
    <div v-else-if="isGlassTheme" class="home-liquid-orbs" aria-hidden="true">
      <span class="home-liquid-orb is-a" />
      <span class="home-liquid-orb is-b" />
      <span class="home-liquid-orb is-c" />
      <span class="home-liquid-orb is-d" />
    </div>

    <!-- Band 1: Asymmetric Editorial Hero + Live Interactive Craft Stage -->
    <section class="home-hero" aria-label="Craft UI 首页">
      <div class="home-hero-grid-bg" aria-hidden="true" />
      <div
        v-if="stageAurora"
        class="home-hero-aurora ui-aurora-backdrop"
        aria-hidden="true"
      />

      <div class="home-container home-hero-inner">
        <div class="home-hero-copy">
          <button
            type="button"
            class="home-eyebrow"
            @click="emit('navigate', 'compose')"
          >
            <span class="home-eyebrow-ver">v{{ release.version }}</span>
            <span class="home-eyebrow-sep" aria-hidden="true" />
            <span>Vue 3 / React 19</span>
          </button>

          <h1 class="home-hero-title">
            <span>精工界面系统</span>
            <span class="home-hero-title-muted">一套词元，双端同源</span>
          </h1>

          <div class="home-hero-actions">
            <UiButton
              size="lg"
              variant="primary"
              @click="emit('navigate', 'overview')"
            >
              浏览组件
            </UiButton>
            <UiButton
              size="lg"
              variant="secondary"
              @click="emit('navigate', 'compose')"
            >
              主题组合器
            </UiButton>
            <UiButton
              size="lg"
              variant="ghost"
              @click="emit('navigate', 'cases')"
            >
              整页样板
            </UiButton>
          </div>

          <div class="home-cli-bar">
            <span class="home-cli-prompt" aria-hidden="true">$</span>
            <code class="home-cli-code">{{ cliCommand }}</code>
            <UiCopyButton :text="cliCommand" label="复制" />
          </div>

          <dl class="home-hero-metrics">
            <div class="home-metric-item">
              <dt>双端组件</dt>
              <dd>{{ totalCount }}</dd>
            </div>
            <div class="home-metric-item">
              <dt>主题皮肤</dt>
              <dd>{{ themePackCount }}</dd>
            </div>
            <div class="home-metric-item">
              <dt>整页样板</dt>
              <dd>{{ templateCount }}</dd>
            </div>
          </dl>
        </div>

        <!-- Live Playable Craft Bento Stage -->
        <div
          ref="stageFrameEl"
          class="home-stage-frame"
          role="region"
          aria-label="实时交互舞台"
          @pointermove="onStagePointerMove"
          @pointerleave="onStagePointerLeave"
        >
          <UiLens
            v-if="isLiquidDesign"
            :depth="0.58"
            :bend="1.28"
            :dispersion="1.65"
            :zoom="1.025"
          />
          <div class="home-stage-bar">
            <span class="home-stage-status"><i class="home-stage-dot" aria-hidden="true" />{{ activeStyleLabel }}</span>
            <div class="home-stage-packs" role="group" aria-label="舞台快捷换肤">
              <button
                type="button"
                class="home-stage-pack-btn"
                :data-active="isDefaultCalmActive ? 'true' : undefined"
                :aria-pressed="isDefaultCalmActive"
                @click="selectDefaultCalm"
              >
                静序
              </button>
              <button
                v-for="pack in curatedFlagshipThemes"
                :key="pack.id"
                type="button"
                class="home-stage-pack-btn"
                :data-active="isFlagshipActive(pack.id, pack.design, pack.mode) ? 'true' : undefined"
                :aria-pressed="isFlagshipActive(pack.id, pack.design, pack.mode)"
                @click="selectFlagship(pack.id)"
              >
                {{ SHORT_PACK_LABEL[pack.id] ?? pack.label }}
              </button>
            </div>
          </div>

          <div class="home-bento-grid">
            <!-- Bento Cell A: Tactile Controls -->
            <div class="home-bento-cell is-controls">
              <div class="home-cell-head">
                <span>触控原语</span>
                <a
                  href="#controls"
                  class="home-cell-link"
                  @click.exact.prevent="emit('navigate', 'controls')"
                >
                  六控件
                </a>
              </div>
              <div class="home-controls-stack">
                <UiSegmentedControl
                  v-model="stagePeriod"
                  :options="stagePeriodOptions"
                  label="演示周期"
                  size="sm"
                  block
                />
                <UiSlider
                  v-model="stageThreshold"
                  label="阻尼阈值"
                  :min="20"
                  :max="100"
                  :step="5"
                  unit="%"
                  :ticks="8"
                />
                <div class="home-controls-inline">
                  <UiSwitch
                    v-model="stageAurora"
                    label="环境呼吸光"
                    size="sm"
                  />
                  <UiNumberInput
                    v-model="stageSeats"
                    label="并发配额"
                    :min="1"
                    :max="64"
                    size="sm"
                  />
                </div>
              </div>
            </div>

            <!-- Bento Cell B: Rolling Number & OTP -->
            <div class="home-bento-cell is-telemetry">
              <div class="home-cell-head">
                <span>跳字与验证</span>
                <a
                  href="#component/UiRollingNumber"
                  class="home-cell-link"
                  @click.exact.prevent="openComponentPage('UiRollingNumber')"
                >
                  UiRollingNumber
                </a>
              </div>
              <div class="home-telemetry-stack">
                <div class="home-rolling-row">
                  <div class="home-rolling-value">
                    <UiRollingNumber
                      :value="liveThroughput"
                      :aria-label="`实时吞吐 ${liveThroughput} req/s`"
                    />
                    <span class="home-rolling-unit">req/s</span>
                  </div>
                  <UiButton
                    size="sm"
                    variant="secondary"
                    aria-label="增加演示吞吐量"
                    @click="pulseMetric"
                  >
                    +128
                  </UiButton>
                </div>

                <UiPinInput
                  v-model="stagePin"
                  label="快捷校验码"
                  :length="4"
                  size="sm"
                />

                <div class="home-badge-row">
                  <UiBadge tone="success">零偏移</UiBadge>
                  <UiBadge tone="accent">
                    {{ workshopFramework === "vue" ? `Vue ${vueCount}` : `React ${reactCount}` }}
                  </UiBadge>
                </div>
              </div>
            </div>

            <!-- Bento Cell C: Live Spread Chart -->
            <div class="home-bento-cell is-chart">
              <div class="home-cell-head">
                <span>实时曲线</span>
                <a
                  href="#component/UiLiveSpreadChart"
                  class="home-cell-link"
                  @click.exact.prevent="openComponentPage('UiLiveSpreadChart')"
                >
                  UiLiveSpreadChart
                </a>
              </div>
              <UiLiveSpreadChart
                :points="liveSpreadPoints"
                primary-label="吞吐"
                secondary-label="基线"
                diff-label="余量"
                summary-tag=""
                :height="148"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 2: Four Curated Main Styles -->
    <section class="home-band" aria-label="四种主风格">
      <div class="home-container">
        <div class="home-band-head">
          <h2>四种主风格</h2>
          <a
            href="#compose"
            class="home-band-link"
            @click.exact.prevent="emit('navigate', 'compose')"
          >
            全部 {{ themePackCount }} 套主题
          </a>
        </div>

        <div class="home-styles-grid" role="group" aria-label="主风格切换">
          <button
            v-for="pack in curatedFlagshipThemes"
            :key="pack.id"
            type="button"
            class="home-style-card"
            :data-active="isFlagshipActive(pack.id, pack.design, pack.mode) ? 'true' : undefined"
            :aria-pressed="isFlagshipActive(pack.id, pack.design, pack.mode)"
            @click="selectFlagship(pack.id)"
          >
            <UiTheme
              :design="pack.design"
              :palette="pack.palette"
              :mode="pack.mode"
              class="home-style-specimen"
              aria-hidden="true"
            >
              <div class="home-specimen-top">
                <span class="home-specimen-chip">{{ pack.specimenMeta }}</span>
                <span class="home-specimen-dot" />
              </div>
              <div class="home-specimen-mid">
                <span class="home-specimen-glyph">{{ pack.specimenGlyph }}</span>
                <div class="home-specimen-bars">
                  <span class="home-specimen-line" />
                  <span class="home-specimen-line is-short" />
                  <span class="home-specimen-cta" />
                </div>
              </div>
            </UiTheme>

            <div class="home-style-meta">
              <div class="home-style-title-row">
                <strong>{{ pack.label }}</strong>
                <span class="home-style-pill">
                  <Check
                    v-if="isFlagshipActive(pack.id, pack.design, pack.mode)"
                    :size="11"
                    aria-hidden="true"
                  />
                  {{ isFlagshipActive(pack.id, pack.design, pack.mode) ? "当前" : "切换" }}
                </span>
              </div>
              <span class="home-style-note">{{ pack.craftNote }}</span>
            </div>
          </button>
        </div>
      </div>
    </section>

    <!-- Band 3: Visual Component Gallery -->
    <section class="home-band" aria-label="组件展厅">
      <div class="home-container">
        <div class="home-band-head">
          <h2>组件展厅</h2>
          <div class="home-gallery-controls">
            <div class="home-filter-pills" role="group" aria-label="组件分类">
              <button
                v-for="tab in galleryTabs"
                :key="tab.id"
                type="button"
                class="home-filter-btn"
                :data-active="activeGalleryTab === tab.id ? 'true' : undefined"
                :aria-pressed="activeGalleryTab === tab.id"
                @click="activeGalleryTab = tab.id"
              >
                {{ tab.label }}
              </button>
            </div>
            <a
              href="#overview"
              class="home-band-link"
              @click.exact.prevent="emit('navigate', 'overview')"
            >
              全部 {{ vueCount }} 个组件
            </a>
          </div>
        </div>

        <div class="home-gallery-grid">
          <a
            v-for="comp in visibleGallery"
            :key="comp.name"
            :href="`#component/${encodeURIComponent(comp.name)}`"
            class="home-gallery-card"
            @click.exact.prevent="openComponentPage(comp.name)"
          >
            <ComponentThumbnail
              :name="comp.name"
              :domain="comp.domain"
              :layer="comp.layer"
            />
            <div class="home-gallery-card-foot">
              <strong>{{ comp.name }}</strong>
              <span class="home-gallery-tag">{{ comp.tag }}</span>
            </div>
          </a>
        </div>

        <div class="home-gallery-more">
          <UiButton
            size="md"
            variant="secondary"
            @click="emit('navigate', 'overview')"
          >
            进入完整双端组件库 ({{ vueCount }} Vue / {{ reactCount }} React)
          </UiButton>
        </div>
      </div>
    </section>

    <!-- Band 4: Templates + Surface Weight Ladder -->
    <section class="home-band" aria-label="整页样板与表面层级">
      <div class="home-container">
        <div class="home-band-head">
          <h2>样板与表面阶梯</h2>
          <a
            href="#cases"
            class="home-band-link"
            @click.exact.prevent="emit('navigate', 'cases')"
          >
            全部 {{ templateCount }} 套样板
          </a>
        </div>

        <div class="home-pair-frame">
          <UiLens
            v-if="isLiquidDesign"
            :depth="0.54"
            :bend="1.22"
            :dispersion="1.5"
            :zoom="1.018"
          />
          <div class="home-pair-pane">
            <div class="home-pane-head">
              <h3>整页样板</h3>
              <a
                href="#cases"
                class="home-cell-link"
                @click.exact.prevent="emit('navigate', 'cases')"
              >
                查看全部
              </a>
            </div>
            <div class="home-template-grid">
              <a
                v-for="tpl in TEMPLATE_SHOWCASE"
                :key="tpl.id"
                :href="`#${tpl.target}`"
                class="home-template-tile"
                @click.exact.prevent="emit('navigate', tpl.target)"
              >
                <div class="home-template-wire" aria-hidden="true">
                  <svg v-if="tpl.id === 'cases'" viewBox="0 0 180 56" fill="none">
                    <rect x="2" y="2" width="38" height="52" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="46" y="2" width="132" height="14" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="46" y="22" width="132" height="32" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="10" y="10" width="22" height="4" rx="2" fill="var(--ui-accent)" />
                    <rect x="54" y="30" width="42" height="4" rx="2" fill="var(--ui-text)" fill-opacity="0.55" />
                    <rect x="54" y="40" width="76" height="4" rx="2" fill="var(--ui-muted)" fill-opacity="0.4" />
                  </svg>
                  <svg v-else-if="tpl.id === 'agent'" viewBox="0 0 180 56" fill="none">
                    <rect x="2" y="2" width="112" height="52" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="120" y="2" width="58" height="52" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="12" y="12" width="68" height="10" rx="3" fill="var(--ui-soft)" />
                    <rect x="36" y="28" width="68" height="14" rx="3" fill="var(--ui-accent)" fill-opacity="0.18" stroke="var(--ui-accent)" stroke-opacity="0.45" />
                    <rect x="128" y="12" width="36" height="4" rx="2" fill="var(--ui-accent)" />
                    <rect x="128" y="22" width="42" height="4" rx="2" fill="var(--ui-muted)" fill-opacity="0.45" />
                  </svg>
                  <svg v-else-if="tpl.id === 'data'" viewBox="0 0 180 56" fill="none">
                    <rect x="2" y="2" width="54" height="22" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="62" y="2" width="54" height="22" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="122" y="2" width="56" height="22" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="2" y="28" width="176" height="26" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <path d="M12 46 Q48 34, 84 42 T168 34" stroke="var(--ui-accent)" stroke-width="2" stroke-linecap="round" />
                  </svg>
                  <svg v-else viewBox="0 0 180 56" fill="none">
                    <rect x="2" y="2" width="84" height="24" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="94" y="2" width="84" height="24" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="2" y="32" width="176" height="22" rx="4" fill="var(--ui-surface)" stroke="var(--ui-border)" />
                    <rect x="14" y="10" width="28" height="8" rx="4" fill="var(--ui-accent)" />
                    <circle cx="38" cy="14" r="3" fill="var(--ui-on-accent)" />
                    <rect x="14" y="41" width="152" height="4" rx="2" fill="var(--ui-border)" />
                    <rect x="14" y="41" width="96" height="4" rx="2" fill="var(--ui-accent)" />
                  </svg>
                </div>
                <strong>{{ tpl.title }}</strong>
                <span>{{ tpl.meta }}</span>
              </a>
            </div>
          </div>

          <div class="home-pair-pane">
            <div class="home-pane-head">
              <h3>表面层级</h3>
              <button
                type="button"
                class="home-mode-pill"
                :aria-label="activeMode === 'light' ? '切换深色观察表面阶梯' : '切换浅色观察表面阶梯'"
                @click="emit('toggleMode')"
              >
                <Moon v-if="activeMode === 'light'" :size="13" aria-hidden="true" />
                <Sun v-else :size="13" aria-hidden="true" />
                <span>{{ activeMode === "light" ? "冷曜石深色" : "纯净浅色" }}</span>
              </button>
            </div>
            <div class="home-surface-ladder" role="list" aria-label="五级表面层级">
              <div
                v-for="rung in SURFACE_RUNGS"
                :key="rung.id"
                class="home-surface-rung"
                :data-rung="rung.id"
                role="listitem"
              >
                <span class="home-surface-label">
                  <i class="home-surface-dot" aria-hidden="true" />
                  <strong>{{ rung.label }}</strong>
                </span>
                <code>{{ rung.token }}</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 5: Minimal Architectural Footer -->
    <footer class="home-footer">
      <div class="home-container home-footer-inner">
        <div class="home-footer-brand">
          <span class="brand-mark">CU</span>
          <strong>Craft UI</strong>
          <span class="home-footer-ver">v{{ release.version }}</span>
          <span class="home-footer-author">by OHLao</span>
        </div>

        <nav class="home-footer-links" aria-label="页脚导航">
          <a href="#overview" @click.exact.prevent="emit('navigate', 'overview')">组件库</a>
          <a href="#cases" @click.exact.prevent="emit('navigate', 'cases')">整页样板</a>
          <a href="#compose" @click.exact.prevent="emit('navigate', 'compose')">组合器</a>
          <a href="#install" @click.exact.prevent="emit('navigate', 'install')">安装接入</a>
          <a :href="llmsHref" target="_blank" rel="noopener">llms.txt</a>
        </nav>

        <div class="home-footer-keys">
          <span><kbd class="topbar-kbd">/</kbd> 搜索</span>
          <span><kbd class="topbar-kbd">{{ isMac ? "⌘K" : "Ctrl K" }}</kbd> 指令</span>
          <span><kbd class="topbar-kbd">{{ isMac ? "⌘Z" : "Ctrl Z" }}</kbd> 撤销</span>
        </div>
      </div>
    </footer>
  </div>
</template>
