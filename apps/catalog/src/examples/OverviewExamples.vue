<script setup lang="ts">
import { computed, inject, onMounted, ref, type Ref } from "vue";
import {
  UiAvatar,
  UiPanel,
  UiButton,
  UiBadge,
  UiStatCard,
  type DesignStyle,
  type ThemePackName,
} from "@ai-design-system/ui";
import { ArrowRight, ArrowUpRight, Check, Search } from "@lucide/vue";
import { catalogCounts } from "../catalog-meta";
import { CORE_30_COMPONENTS, curatedFlagshipThemes } from "../library";
import { getLlmsTxtHref } from "../workshop-context";
import { prefetchCatalogIndex } from "../GlobalCommandPalette.vue";
import CatalogSearchPanel, { type CatalogIndexItem } from "./CatalogSearchPanel.vue";
import ComponentThumbnail from "./ComponentThumbnail.vue";

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
}>();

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

const vueCount = catalogCounts.vue;
const llmsHref = getLlmsTxtHref();

type GalleryTab =
  | "featured"
  | "inputs"
  | "charts"
  | "ai"
  | "shell"
  | "motion"
  | "all";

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
  "UiTagsInput",
  "UiPinInput",
  "UiSankeyChart",
  "UiHeatmapCalendar",
  "UiBeeswarmChart",
  "UiSlopeChart",
  "UiBulletChart",
  "UiTreemapChart",
  "UiRiverChart",
  "UiRoseChart",
  "UiCarousel",
  "UiMetricBentoCard",
  "UiLiveSpreadChart",
  "UiTactileDumbbell",
  "UiWaterfallBridge",
  "UiReleasePipelineCard",
  "UiDataTable",
  "UiCommand",
  "UiAgentShell",
  "UiDesktopShell",
] as const;

const CORE_30_SET = new Set(CORE_30_COMPONENTS.map((c) => c.name));

const activeGalleryTab = ref<GalleryTab>("featured");
const galleryExpanded = ref(false);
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
    const hasReact = reactNameSet.value.has(item.name);
    list.push({
      name: item.name,
      domain: item.domain,
      layer: item.layer,
      tag: CORE_30_SET.has(item.name) ? "Core" : hasReact ? "Vue · React" : "Vue",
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

const FALLBACK_FEATURED: GalleryCardItem[] = FEATURED_NAMES.map((name) => ({
  name,
  domain: name.includes("Chart") ? "data" : "primitives",
  layer: name.includes("Agent") ? "ai" : "core",
  tag: CORE_30_SET.has(name) ? "Core" : "Vue · React",
}));

const galleryTabs = computed<Array<{ id: GalleryTab; label: string }>>(() => [
  { id: "featured", label: "精选" },
  { id: "inputs", label: "输入与表单" },
  { id: "charts", label: "数据与图表" },
  { id: "ai", label: "AI & Agent" },
  { id: "shell", label: "工作台与布局" },
  { id: "motion", label: "动效与媒体" },
  { id: "all", label: `全部 (${vueCount})` },
]);

const filteredGallery = computed<GalleryCardItem[]>(() => {
  const all = allUniqueVueComponents.value;
  if (!all.length) return FALLBACK_FEATURED;
  const pickByOrder = (names: readonly string[]) =>
    names
      .map((n) => vueComponentMap.value.get(n))
      .filter((x): x is GalleryCardItem => Boolean(x));

  const prioritize = (
    items: GalleryCardItem[],
    priorityNames: readonly string[],
  ) => {
    const rank = new Map(priorityNames.map((n, i) => [n, i]));
    return [...items].sort((a, b) => {
      const ra = rank.get(a.name) ?? 999;
      const rb = rank.get(b.name) ?? 999;
      return ra !== rb ? ra - rb : a.name.localeCompare(b.name);
    });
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
          "UiFilePicker",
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
          "UiKineticRing",
          "UiMagneticWaffle",
          "UiWaterfallBridge",
          "UiMetricBentoCard",
          "UiDataTable",
        ],
      );
    case "ai":
      return all.filter((c) => c.layer === "ai" || c.domain === "ai");
    case "shell":
      return all.filter((c) =>
        ["shell", "layout", "workbench", "ops", "maas", "billing", "governance", "platform"].includes(
          c.domain,
        ),
      );
    case "motion":
      return all.filter(
        (c) =>
          c.layer === "effects" ||
          ["motion", "effects", "media", "studio"].includes(c.domain),
      );
    case "all":
    default:
      return all;
  }
});

const visibleGallery = computed(() => {
  if (galleryExpanded.value || filteredGallery.value.length <= 24) {
    return filteredGallery.value;
  }
  return filteredGallery.value.slice(0, 24);
});

function selectGalleryTab(tab: GalleryTab) {
  activeGalleryTab.value = tab;
  galleryExpanded.value = false;
}

function openComponentPage(name: string) {
  emit("navigate", { view: "component", component: name, page: true });
}

function isFlagshipActive(
  id: ThemePackName,
  design: DesignStyle,
  mode: "light" | "dark",
): boolean {
  if (activePack.value) return activePack.value === id;
  if (id === "frost-gold") {
    return activeDesign.value === "glass" && activeMode.value === "dark";
  }
  return activeDesign.value === design;
}

function selectFlagship(id: ThemePackName) {
  applyThemePack?.(id);
}
</script>

<template>
  <div class="overview-exhibition">
    <!-- 1. Clean Hero + 4 Flagship Themes -->
    <section class="overview-hero-showcase" aria-label="主题切换">
      <div class="overview-hero-clean-top">
        <div class="profile-row" style="gap: 10px">
          <UiAvatar name="OHLAO" fallback="OHLAO" size="sm" color="blue" />
          <h2 style="margin: 0">先定风格，再取组件</h2>
        </div>
        <div class="ui-actions overview-hero-actions">
          <UiButton size="sm" variant="primary" @click="emit('navigate', 'compose')">
            组合器 <ArrowRight :size="14" />
          </UiButton>
          <UiButton size="sm" variant="secondary" @click="emit('navigate', 'cases')">
            样板 12
          </UiButton>
          <UiButton
            v-if="openCommandPalette"
            size="sm"
            variant="ghost"
            @click="openCommandPalette"
          >
            <Search :size="13" />
            <kbd class="topbar-kbd">{{ isMac ? "⌘K" : "Ctrl K" }}</kbd>
          </UiButton>
          <a
            class="demo-llms-link"
            :href="llmsHref"
            target="_blank"
            rel="noopener"
            >llms.txt ↗</a
          >
          <a
            href="#compose"
            class="overview-inline-link"
            @click.exact.prevent="emit('navigate', 'compose')"
          >
            13 套主题 <ArrowUpRight :size="13" />
          </a>
        </div>
      </div>

      <div class="overview-flagship-grid" role="group" aria-label="精选主题">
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
          <div class="flagship-specimen" :data-pack="pack.id" aria-hidden="true">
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
          </div>
        </button>
      </div>
    </section>

    <!-- 2. Clean Visual Component Gallery -->
    <section class="overview-gallery-section" aria-label="组件展厅">
      <div class="overview-section-head">
        <h2>组件展厅</h2>
        <div class="core30-pillars" role="group" aria-label="组件分类">
          <button
            v-for="tab in galleryTabs"
            :key="tab.id"
            type="button"
            class="core30-pillar-btn"
            :data-active="activeGalleryTab === tab.id ? 'true' : undefined"
            :aria-pressed="activeGalleryTab === tab.id"
            @click="selectGalleryTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="gallery-card-grid">
        <a
          v-for="comp in visibleGallery"
          :key="comp.name"
          :href="`#component/${encodeURIComponent(comp.name)}`"
          class="gallery-card"
          @click.exact.prevent="openComponentPage(comp.name)"
        >
          <ComponentThumbnail
            :name="comp.name"
            :domain="comp.domain"
            :layer="comp.layer"
          />
          <div class="gallery-card-body">
            <div class="gallery-card-head">
              <strong>{{ comp.name }}</strong>
              <span class="gallery-card-pill">{{ comp.tag }}</span>
            </div>
          </div>
        </a>
      </div>

      <div v-if="filteredGallery.length > 24" class="catalog-more-row">
        <UiButton
          size="sm"
          variant="secondary"
          @click="galleryExpanded = !galleryExpanded"
        >
          {{
            galleryExpanded
              ? "收起"
              : `展开全部 (${filteredGallery.length})`
          }}
        </UiButton>
      </div>
    </section>

    <!-- 3. Visual Weight System (Zero-prose specimen) -->
    <section class="overview-weight-section" aria-label="视觉重量">
      <div class="overview-section-head">
        <h2>视觉重量</h2>
        <div class="overview-weight-badges" aria-label="状态色">
          <UiBadge tone="success">已对齐</UiBadge>
          <UiBadge tone="warning">待确认</UiBadge>
          <UiBadge tone="danger">已阻断</UiBadge>
          <UiBadge tone="info">同步中</UiBadge>
        </div>
      </div>

      <div class="overview-weight-ladder" role="list" aria-label="surface 阶梯">
        <div class="overview-weight-rung" role="listitem" data-rung="sunken">
          <strong>sunken</strong>
          <code>--ui-surface-sunken</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="canvas">
          <strong>canvas</strong>
          <code>--ui-surface-canvas</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="panel">
          <strong>panel</strong>
          <code>--ui-surface-panel</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="raised">
          <strong>raised</strong>
          <code>--ui-surface-raised</code>
        </div>
        <div class="overview-weight-rung" role="listitem" data-rung="inverse">
          <strong>inverse</strong>
          <code>--ui-surface-inverse</code>
        </div>
      </div>

      <div class="overview-weight-grid">
        <UiStatCard label="本月调用" value="128,430" delta="+12.4%" delta-tone="success" />
        <UiStatCard label="活跃工作区" value="42" emphasis="primary" delta="+3" delta-tone="success" />
        <UiStatCard label="待处理告警" value="3" emphasis="inverse" delta="-2" delta-tone="warning" />
        <UiPanel title="达成率" emphasis="inverse">
          <p class="ui-number" data-emphasis="strong">98.6%</p>
        </UiPanel>
      </div>
    </section>

    <!-- 4. Component Search & Inspector -->
    <section class="overview-live-section" aria-label="组件检索">
      <div class="overview-grid">
        <CatalogSearchPanel @navigate="emit('navigate', $event)" />
      </div>
    </section>
  </div>
</template>
