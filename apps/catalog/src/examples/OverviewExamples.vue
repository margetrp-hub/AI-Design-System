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
  curatedFlagshipThemes,
  groups,
  navigationTiers,
} from "../library";
import {
  WORKSHOP_INTENTS,
  getLlmsTxtHref,
  type WorkshopIntentRecipe,
} from "../workshop-context";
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
const reactCount = catalogCounts.react;
const totalCount = catalogCounts.total;
const llmsHref = getLlmsTxtHref();

type GalleryTab =
  | "featured"
  | "charts"
  | "core30"
  | "kinetic"
  | "ai"
  | "shell"
  | "motion"
  | "all";

interface GalleryCardItem {
  name: string;
  domain: string;
  layer: string;
  summary: string;
  tag: string;
  hasReact: boolean;
}

const CHART_8_NAMES = [
  "UiSankeyChart",
  "UiHeatmapCalendar",
  "UiBeeswarmChart",
  "UiSlopeChart",
  "UiBulletChart",
  "UiTreemapChart",
  "UiRiverChart",
  "UiRoseChart",
] as const;

const KINETIC_10_NAMES = [
  "UiCraftCard",
  "UiMetricBentoCard",
  "UiStackedDeckCard",
  "UiActionTriageCard",
  "UiLiveSpreadChart",
  "UiTactileDumbbell",
  "UiKineticRing",
  "UiMagneticWaffle",
  "UiWaterfallBridge",
  "UiRollingNumber",
] as const;

const FEATURED_24_NAMES = [
  "UiSankeyChart",
  "UiHeatmapCalendar",
  "UiBeeswarmChart",
  "UiSlopeChart",
  "UiBulletChart",
  "UiTreemapChart",
  "UiRiverChart",
  "UiRoseChart",
  "UiMetricBentoCard",
  "UiLiveSpreadChart",
  "UiTactileDumbbell",
  "UiWaterfallBridge",
  "UiReleasePipelineCard",
  "UiCraftCard",
  "UiButton",
  "UiDataTable",
  "UiCommand",
  "UiDialog",
  "UiTabs",
  "UiAppearancePicker",
  "UiAgentShell",
  "UiDesktopShell",
  "UiLiquidGlassDock",
  "UiAuthLayout",
] as const;

const CORE_30_SET = new Set(CORE_30_COMPONENTS.map((c) => c.name));
const CORE_30_MAP = new Map(CORE_30_COMPONENTS.map((c) => [c.name, c.summary]));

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
      summary: CORE_30_MAP.get(item.name) || item.purpose,
      tag: hasReact ? "Vue · React" : "Vue 3",
      hasReact,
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

const FALLBACK_FEATURED: GalleryCardItem[] = FEATURED_24_NAMES.map((name) => ({
  name,
  domain: name.includes("Chart") ? "data" : "primitives",
  layer: name.includes("Agent") ? "ai" : "core",
  summary: CORE_30_MAP.get(name) || "点击进入独立组件页查看实时预览与双端代码",
  tag: "Vue · React",
  hasReact: true,
}));

const galleryTabs = computed<Array<{ id: GalleryTab; label: string }>>(() => [
  { id: "featured", label: "精选推荐 (24)" },
  { id: "charts", label: "8 大图表 (8)" },
  { id: "core30", label: "Core 30 (30)" },
  { id: "kinetic", label: "灵动卡片 (10)" },
  { id: "ai", label: "AI & Agent" },
  { id: "shell", label: "桌面与工作台" },
  { id: "motion", label: "动效交互" },
  { id: "all", label: `全部组件 (${vueCount})` },
]);

const filteredGallery = computed<GalleryCardItem[]>(() => {
  const all = allUniqueVueComponents.value;
  if (!all.length) return FALLBACK_FEATURED;
  const pickByOrder = (names: readonly string[]) =>
    names
      .map((n) => vueComponentMap.value.get(n))
      .filter((x): x is GalleryCardItem => Boolean(x));

  switch (activeGalleryTab.value) {
    case "featured":
      return pickByOrder(FEATURED_24_NAMES);
    case "charts":
      return pickByOrder(CHART_8_NAMES);
    case "core30":
      return CORE_30_COMPONENTS.map(
        (c) =>
          vueComponentMap.value.get(c.name) ?? {
            name: c.name,
            domain: "forms",
            layer: "core",
            summary: c.summary,
            tag: "Vue · React",
            hasReact: true,
          },
      );
    case "kinetic":
      return pickByOrder(KINETIC_10_NAMES);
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
        (c) => c.layer === "effects" || c.domain === "motion" || c.domain === "effects",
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

function triggerIntent(intent: WorkshopIntentRecipe) {
  if (intent.pack) {
    applyThemePack?.(intent.pack);
    return;
  }
  if (intent.component) {
    emit("navigate", { view: "component", component: intent.component, page: true });
    return;
  }
  if (intent.view) {
    emit("navigate", intent.view);
  }
}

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
    <!-- 1. Hero + Curated Flagship Theme Switcher -->
    <section class="overview-hero-showcase" aria-label="设计系统导览与旗舰主风格">
      <div class="overview-hero-lead">
        <div class="overview-hero-copy">
          <div class="profile-row" style="gap: 8px; margin-bottom: 4px">
            <UiAvatar name="OHLAO" fallback="OHLAO" size="sm" color="blue" />
            <span class="overview-kicker" style="margin: 0">OHLao Craft UI</span>
          </div>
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
              <Search :size="14" /> 指令
              <kbd class="topbar-kbd">{{ isMac ? "⌘K" : "Ctrl K" }}</kbd>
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
            <dt>主题包</dt>
            <dd>4<span>/ 13 精选</span></dd>
          </div>
          <div>
            <dt>组件独立页</dt>
            <dd>{{ vueCount }}<span>100% 真机</span></dd>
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
          全部 13 套主题包 <ArrowUpRight :size="13" />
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
            <p>{{ pack.craftNote }}</p>
          </div>
        </button>
      </div>
    </section>

    <!-- 2. Aceternity-Style Visual Component Gallery (Click any card -> Dedicated Component Page) -->
    <section class="overview-gallery-section" aria-label="组件展厅首页卡片">
      <div class="overview-section-head">
        <div>
          <h2>组件展厅</h2>
          <p>每个组件独立成页，点击卡片进入真机交互预览、Vue / React 双端代码与接口文档。</p>
        </div>
        <div class="core30-pillars" role="group" aria-label="按分类浏览组件卡片">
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
              <span class="gallery-card-pill">
                {{ CORE_30_SET.has(comp.name) ? "Core 30" : comp.tag }}
              </span>
            </div>
            <p>{{ comp.summary }}</p>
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
              ? "收起（仅看前 24 项）"
              : `展开全部 ${filteredGallery.length} 个组件卡片`
          }}
        </UiButton>
      </div>
    </section>

    <!-- 3. Visual Weight System Ladder (Required Showcase) -->
    <section class="overview-weight-section" aria-label="视觉重量阶梯示范">
      <div class="overview-section-head">
        <div>
          <h2>视觉重量</h2>
          <p>surface 五阶 + inverse 锚点，一页一个重心；切换上方主题包自动派生跟随。</p>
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
        <UiStatCard
          label="本月调用"
          value="128,430"
          delta="+12.4%"
          delta-tone="success"
          hint="默认档：panel + 数字权重"
        />
        <UiStatCard
          label="活跃工作区"
          value="42"
          emphasis="primary"
          delta="+3"
          delta-tone="success"
          hint="primary：raised + 数字强档"
        />
        <UiStatCard
          label="待处理告警"
          value="3"
          emphasis="inverse"
          delta="-2"
          delta-tone="warning"
          hint="inverse 锚点：全页唯一重心"
        />
        <UiPanel title="锚点卡" description='emphasis="inverse"' emphasis="inverse">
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

    <!-- 4. Full Component Search & AI Spec Inspector -->
    <section class="overview-live-section" aria-label="全量组件检索与接口速查">
      <div class="overview-grid">
        <CatalogSearchPanel @navigate="emit('navigate', $event)" />
      </div>
    </section>

    <!-- 5. Collapsible Full Channel Directory -->
    <details class="overview-disclosure">
      <summary class="overview-disclosure-summary">
        <span>按场景频道浏览 (9)</span>
        <small>查看整页组合演示与实验室合集</small>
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
