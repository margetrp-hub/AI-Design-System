<script lang="ts">
export interface CatalogIndexItem {
  id: string;
  name: string;
  framework: "vue" | "react";
  layer: string;
  domain: string;
  importPath: string;
  source: string;
  purpose: string;
  keywords: string[];
  props: string[];
  events: string[];
}

const persistedSearchState = {
  query: "",
  quickSearch: "",
  layerFilter: "all",
  domainFilter: "all",
  selectedId: "vue:UiAppearancePicker",
};
</script>

<script setup lang="ts">
import { computed, defineAsyncComponent, inject, nextTick, onMounted, ref, watch } from "vue";
import { findZeroResultSuggestions } from "@ai-design-system/effects";
import { Check, FileText, X } from "@lucide/vue";
import {
  UiPanel,
  UiBadge,
  UiButton,
  UiCopyButton,
  UiEmptyState,
  UiExpandableSearch,
  UiInput,
  UiSelect,
  UiSkeleton,
  UiTabs,
  type ThemePackName,
} from "@ai-design-system/ui";
import { catalogCounts } from "../catalog-meta";
import {
  WORKSHOP_INTENTS,
  buildComponentAiMarkdown,
  copyClipboardText,
  getLlmsTxtHref,
  notifyWorkshopToast,
  pushWorkshopUndo,
  setWorkshopFramework,
  workshopFramework,
  type WorkshopIntentRecipe,
} from "../workshop-context";
import { resolveComponentRoute } from "./component-routes";

const CatalogComponentPreview = defineAsyncComponent(
  () => import("./CatalogComponentPreview.vue"),
);

const domainLabels: Record<string, string> = {
  all: "全部域",
  primitives: "基础原语",
  forms: "表单输入",
  navigation: "导航选择",
  overlay: "浮层弹窗",
  overlays: "浮层弹窗",
  data: "数据表格",
  layout: "页面骨架",
  shell: "应用外壳",
  marketing: "官网营销",
  ai: "AI & Agent",
  effects: "特效背景",
  motion: "动效过渡",
  studio: "栖间空间",
  workbench: "工作台协作",
  maas: "MaaS 网关",
  "maas-gateway": "MaaS 网关",
  platform: "数据平台",
  "platform-screen": "数据大屏",
  governance: "权限安全",
  "governance-security": "安全合规",
  billing: "计费对账",
  "billing-extra": "结算规则",
  ops: "监控产线",
  "ops-monitoring": "监控探针",
  advanced: "高级输入",
  "advanced-inputs": "高级输入",
  "advanced-extra": "高级交互",
  media: "媒体收件箱",
  "media-inbox": "媒体收件箱",
};

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
}>();

const applyThemePack = inject<((packId: ThemePackName) => void) | undefined>(
  "applyThemePack",
  undefined,
);

const items = ref<CatalogIndexItem[]>([]);
const loading = ref(true);
const loadError = ref("");
const query = ref(persistedSearchState.query);
const quickSearch = ref(persistedSearchState.quickSearch);
const framework = ref<"all" | "vue" | "react">("all");
const layerFilter = ref(persistedSearchState.layerFilter);
const domainFilter = ref(persistedSearchState.domainFilter);
const showAll = ref(false);
const selectedId = ref<string>(persistedSearchState.selectedId);
const searchFieldRef = ref<HTMLElement | null>(null);
const exactPreviewCount = ref<number | null>(null);

watch([query, quickSearch, layerFilter, domainFilter, selectedId], () => {
  persistedSearchState.query = query.value;
  persistedSearchState.quickSearch = quickSearch.value;
  persistedSearchState.layerFilter = layerFilter.value;
  persistedSearchState.domainFilter = domainFilter.value;
  persistedSearchState.selectedId = selectedId.value;
});

const previewCoveragePercent = computed(() =>
  exactPreviewCount.value === null
    ? 0
    : Math.min(
        100,
        Math.round((exactPreviewCount.value / Math.max(1, catalogCounts.vue)) * 100),
      ),
);

function handlePreviewCoverage(payload: { exact: number; ready: boolean }) {
  if (payload.ready) {
    exactPreviewCount.value = payload.exact;
  }
}

async function loadIndex() {
  loading.value = true;
  loadError.value = "";
  try {
    const mod = await import("../catalog-index.json");
    items.value = (mod.default ?? mod) as CatalogIndexItem[];
  } catch (err) {
    loadError.value =
      err instanceof Error ? err.message : "索引加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadIndex();
  void nextTick(() => {
    searchFieldRef.value
      ?.querySelector<HTMLInputElement>("input")
      ?.setAttribute("data-catalog-search-input", "true");
  });
});

const availableDomains = computed(() => {
  const seen = new Set<string>();
  for (const item of items.value) {
    if (framework.value === "all" || item.framework === framework.value) {
      seen.add(item.domain);
    }
  }
  return [
    { value: "all", label: "全部域" },
    ...Array.from(seen)
      .sort()
      .map((d) => ({ value: d, label: domainLabels[d] || d })),
  ];
});

const activeQuery = computed(() => (query.value || quickSearch.value).trim());

const filtered = computed(() => {
  const terms = activeQuery.value.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return items.value.filter((item) => {
    if (framework.value !== "all" && item.framework !== framework.value) {
      return false;
    }
    if (layerFilter.value !== "all" && item.layer !== layerFilter.value) {
      return false;
    }
    if (domainFilter.value !== "all" && item.domain !== domainFilter.value) {
      return false;
    }
    if (!terms.length) return true;
    const haystack = [
      item.name,
      item.purpose,
      item.layer,
      item.domain,
      domainLabels[item.domain] || "",
      ...item.keywords,
      ...item.props,
    ]
      .join(" ")
      .toLocaleLowerCase();
    return terms.every((t) => haystack.includes(t));
  });
});

const visibleItems = computed(() =>
  showAll.value ? filtered.value : filtered.value.slice(0, 12),
);

const rescueSuggestions = computed(() => {
  if (filtered.value.length || !activeQuery.value || !items.value.length) {
    return [] as CatalogIndexItem[];
  }
  const seen = new Set<string>();
  const unique: CatalogIndexItem[] = [];
  for (const item of items.value) {
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    unique.push(item);
  }
  return findZeroResultSuggestions(activeQuery.value, unique, {
    limit: 5,
    minScore: 0.2,
    getText: (item) => [
      item.name,
      item.purpose,
      domainLabels[item.domain] || item.domain,
      ...item.keywords,
    ],
  });
});

const selectedItem = computed(
  () =>
    filtered.value.find((i) => i.id === selectedId.value) ??
    filtered.value[0] ??
    null,
);

watch(filtered, (list) => {
  if (!list.length) return;
  if (!list.some((i) => i.id === selectedId.value)) {
    selectedId.value = list[0].id;
  }
});

function openComponentDemo(item: CatalogIndexItem) {
  emit("navigate", { view: "component", component: item.name, page: true });
}

const effectiveSnippetFramework = computed<"vue" | "react">(() => {
  const item = selectedItem.value;
  if (!item) return workshopFramework.value;
  const hasTarget = items.value.some(
    (x) => x.name === item.name && x.framework === workshopFramework.value,
  );
  return hasTarget ? workshopFramework.value : item.framework;
});

const importSnippet = computed(() => {
  const item = selectedItem.value;
  if (!item) return "";
  const fw = effectiveSnippetFramework.value;
  const matched =
    items.value.find((x) => x.name === item.name && x.framework === fw) ?? item;
  const cssLayer =
    matched.layer === "ai"
      ? "ai.css"
      : matched.layer === "effects"
        ? "effects.css"
        : matched.layer === "studio"
          ? "studio.css"
          : "core.css";
  const pkgPrefix =
    fw === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  return [
    `import { ${matched.name} } from '${matched.importPath}'`,
    `import '${pkgPrefix}/tokens.css'`,
    `import '${pkgPrefix}/${cssLayer}'`,
    `import '${pkgPrefix}/languages.css'`,
  ].join("\n");
});

const cliSnippet = computed(() => {
  const item = selectedItem.value;
  if (!item) return "";
  return `npm run ui -- show --framework ${effectiveSnippetFramework.value} ${item.name} --markdown`;
});

const llmsHref = getLlmsTxtHref();
const inspectorMdCopied = ref(false);
let inspectorMdTimer: ReturnType<typeof setTimeout> | undefined;

const selectedAiMarkdown = computed(() => {
  const item = selectedItem.value;
  if (!item) return "";
  const fw = effectiveSnippetFramework.value;
  const matched =
    items.value.find((x) => x.name === item.name && x.framework === fw) ?? item;
  return buildComponentAiMarkdown({
    title: matched.name,
    names: matched.name,
    framework: fw,
    layer: matched.layer,
    importPath: matched.importPath,
    purpose: matched.purpose,
    props: matched.props,
    events: matched.events,
  });
});

watch(selectedId, () => {
  inspectorMdCopied.value = false;
  clearTimeout(inspectorMdTimer);
});

async function copySelectedAiMarkdown() {
  const item = selectedItem.value;
  if (!item) return;
  const fwLabel = effectiveSnippetFramework.value === "vue" ? "Vue 3" : "React";
  inspectorMdCopied.value = true;
  clearTimeout(inspectorMdTimer);
  inspectorMdTimer = setTimeout(() => {
    inspectorMdCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(selectedAiMarkdown.value);
  if (ok) {
    notifyWorkshopToast({
      title: "已复制 AI Markdown",
      description: `${item.name} · ${fwLabel}`,
      tone: "success",
    });
  } else {
    inspectorMdCopied.value = false;
    clearTimeout(inspectorMdTimer);
    notifyWorkshopToast({ title: "复制失败", tone: "warning" });
  }
}

function applyQuickTag(tag: string) {
  query.value = tag;
  showAll.value = false;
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

function resetFilters() {
  const prev = {
    q: query.value,
    qs: quickSearch.value,
    fw: framework.value,
    lf: layerFilter.value,
    df: domainFilter.value,
    all: showAll.value,
  };
  query.value = "";
  quickSearch.value = "";
  framework.value = "all";
  layerFilter.value = "all";
  domainFilter.value = "all";
  showAll.value = false;
  pushWorkshopUndo({
    title: "已重置组件筛选",
    rollback: () => {
      query.value = prev.q;
      quickSearch.value = prev.qs;
      framework.value = prev.fw;
      layerFilter.value = prev.lf;
      domainFilter.value = prev.df;
      showAll.value = prev.all;
    },
  });
}

function clearSearchQuery() {
  const prevQ = query.value;
  const prevQs = quickSearch.value;
  query.value = "";
  quickSearch.value = "";
  if (prevQ || prevQs) {
    pushWorkshopUndo({
      title: "已清空搜索词",
      rollback: () => {
        query.value = prevQ;
        quickSearch.value = prevQs;
      },
    });
  }
  void nextTick(() => searchFieldRef.value?.querySelector<HTMLInputElement>("input")?.focus());
}

function onSearchInputKeyDown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Escape" && (query.value || quickSearch.value)) {
    event.preventDefault();
    clearSearchQuery();
    return;
  }
  const list = visibleItems.value;
  if (!list.length) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const cur = list.findIndex((i) => i.id === selectedId.value);
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const next = cur < 0 ? 0 : (cur + delta + list.length) % list.length;
    selectedId.value = list[next].id;
    void nextTick(() => {
      document
        .querySelector<HTMLElement>('.catalog-result-card[data-active="true"]')
        ?.scrollIntoView({ block: "nearest" });
    });
  } else if (event.key === "Enter" && selectedItem.value) {
    event.preventDefault();
    openComponentDemo(selectedItem.value);
  }
}
</script>

<template>
  <UiPanel
    style="grid-column: 1 / -1; min-width: 0; max-width: 100%"
    title="组件与接口检索"
  >
    <template #actions>
      <div class="ui-actions" style="flex-wrap: wrap; max-width: 100%">
        <UiExpandableSearch
          v-model="quickSearch"
          label="顶栏快捷检索组件"
          placeholder="快捷搜索组件…"
          @submit="query = $event"
        />
        <a
          class="demo-llms-link"
          :href="llmsHref"
          target="_blank"
          rel="noopener"
          >llms.txt ↗</a
        >
        <UiButton size="sm" variant="ghost" @click="emit('navigate', 'themes')">
          外观与色板 ↗
        </UiButton>
      </div>
    </template>

    <div class="catalog-search-shell">
      <div role="search" aria-label="组件索引检索" class="catalog-search-controls">
        <div ref="searchFieldRef" class="catalog-search-input-wrap" style="min-width: 0">
          <UiInput
            v-model="query"
            type="search"
            label="搜索组件、场景或 Props"
            placeholder="输入组件名或意图词…"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="search"
            @keydown="onSearchInputKeyDown"
          />
          <kbd v-if="!query" class="search-slash-kbd" aria-hidden="true">/</kbd>
          <button
            v-if="query"
            type="button"
            class="search-clear-btn"
            aria-label="清空组件搜索"
            @click="clearSearchQuery"
          >
            <X :size="13" />
          </button>
        </div>
        <UiSelect
          v-model="layerFilter"
          label="分层"
          :options="[
            { value: 'all', label: '全部分层' },
            { value: 'core', label: 'core 主力' },
            { value: 'ai', label: 'ai 套件' },
            { value: 'effects', label: 'effects 特效' },
            { value: 'studio', label: 'studio 空间' },
          ]"
        />
        <UiSelect
          v-model="domainFilter"
          label="业务域"
          :options="availableDomains"
        />
      </div>

      <div class="catalog-search-bar-row">
        <UiTabs
          v-model="framework"
          label="按框架筛选"
          variant="segment"
          :items="[
            { value: 'all', label: `全部 (${catalogCounts.total})` },
            { value: 'vue', label: `Vue (${catalogCounts.vue})` },
            { value: 'react', label: `React (${catalogCounts.react})` },
          ]"
        />
        <div class="catalog-quick-chips">
          <UiButton
            v-for="tag in [
              'UiAppearancePicker',
              'UiDataTable',
              'UiAgentShell',
              'UiCommand',
              'kanban',
              'billing',
            ]"
            :key="tag"
            size="sm"
            variant="ghost"
            @click="applyQuickTag(tag)"
          >
            {{ tag }}
          </UiButton>
        </div>
      </div>

      <div v-if="loadError" class="catalog-error-bar" role="alert">
        <span>{{ loadError }}（草稿已保留）</span>
        <UiButton size="sm" variant="secondary" @click="loadIndex">重试</UiButton>
      </div>

      <div v-else-if="loading" class="catalog-search-workspace" aria-busy="true">
        <div class="catalog-search-results">
          <div v-for="n in 6" :key="n" class="catalog-result-card">
            <UiSkeleton :lines="3" />
          </div>
        </div>
        <aside class="catalog-inspector" aria-hidden="true">
          <UiSkeleton :lines="6" />
        </aside>
      </div>

      <template v-else>
        <div class="catalog-search-meta">
          <div class="catalog-search-meta-left">
            <span class="muted small">
              <strong>{{ filtered.length }}</strong> 项导出
              <template v-if="activeQuery">·「{{ activeQuery }}」</template>
            </span>
            <UiBadge v-if="exactPreviewCount !== null" tone="success">
              真机预览 {{ exactPreviewCount }}/{{ catalogCounts.vue }} ({{ previewCoveragePercent }}%)
            </UiBadge>
            <span v-if="filtered.length" class="catalog-kbd-tip">↑↓ 预览 · ↵ 直达</span>
          </div>
          <UiButton
            v-if="
              activeQuery ||
              framework !== 'all' ||
              layerFilter !== 'all' ||
              domainFilter !== 'all'
            "
            size="sm"
            variant="ghost"
            @click="resetFilters"
          >
            重置筛选
          </UiButton>
        </div>

        <UiEmptyState
          v-if="!filtered.length"
          illustration="search"
          title="未找到匹配组件"
          :description="rescueSuggestions.length ? '试试相近组件或任务意图' : '试试以下热门意图'"
        >
          <div v-if="rescueSuggestions.length" class="zero-rescue-row">
            <UiButton
              v-for="cand in rescueSuggestions"
              :key="cand.id"
              size="sm"
              variant="secondary"
              @click="applyQuickTag(cand.name)"
            >
              试试 {{ cand.name }}
            </UiButton>
          </div>
          <div class="zero-rescue-row">
            <UiButton
              v-for="intent in WORKSHOP_INTENTS.slice(0, 4)"
              :key="intent.id"
              size="sm"
              variant="ghost"
              @click="triggerIntent(intent)"
            >
              {{ intent.label }}
            </UiButton>
          </div>
          <div class="ui-actions" style="justify-content: center">
            <UiButton v-if="activeQuery" size="sm" variant="secondary" @click="clearSearchQuery">
              清空搜索 (Esc)
            </UiButton>
            <UiButton size="sm" variant="primary" @click="resetFilters">
              显示全部 {{ catalogCounts.total }} 项
            </UiButton>
          </div>
        </UiEmptyState>

        <div v-else class="catalog-search-workspace">
          <div class="catalog-search-results">
            <button
              v-for="item in visibleItems"
              :key="item.id"
              type="button"
              class="catalog-result-card"
              :data-active="selectedItem?.id === item.id ? 'true' : undefined"
              :aria-pressed="selectedItem?.id === item.id"
              @click="selectedId = item.id"
            >
              <div class="catalog-result-head">
                <strong>{{ item.name }}</strong>
                <div class="ui-actions">
                  <UiBadge :tone="item.framework === 'vue' ? 'success' : 'info'">
                    {{ item.framework.toUpperCase() }}
                  </UiBadge>
                  <UiBadge tone="neutral">{{ item.layer }}</UiBadge>
                </div>
              </div>
              <p>{{ item.purpose }}</p>
              <small>{{ domainLabels[item.domain] || item.domain }}</small>
            </button>
          </div>

          <aside v-if="selectedItem" class="catalog-inspector" aria-label="组件接口速查">
            <div class="catalog-inspector-head">
              <div>
                <span class="eyebrow">{{ selectedItem.id }}</span>
                <h3>{{ selectedItem.name }}</h3>
              </div>
              <div class="ui-actions" style="gap: 6px">
                <UiBadge color="blue">
                  {{ domainLabels[selectedItem.domain] || selectedItem.domain }}
                </UiBadge>
                <UiButton
                  size="sm"
                  variant="primary"
                  @click="openComponentDemo(selectedItem)"
                >
                  独立页 ↗
                </UiButton>
              </div>
            </div>
            <p class="muted small">{{ selectedItem.purpose }}</p>
            <CatalogComponentPreview
              :item="selectedItem"
              @open-demo="openComponentDemo(selectedItem)"
              @coverage="handlePreviewCoverage"
            />
            <div class="catalog-inspector-block">
              <div class="demo-source-toolbar">
                <span class="small muted">分层导入 ({{ effectiveSnippetFramework.toUpperCase() }})</span>
                <div class="demo-fw-pills" role="group" aria-label="导入代码框架">
                  <button
                    type="button"
                    class="demo-fw-pill"
                    :aria-pressed="workshopFramework === 'vue'"
                    @click="setWorkshopFramework('vue')"
                  >
                    Vue
                  </button>
                  <button
                    type="button"
                    class="demo-fw-pill"
                    :aria-pressed="workshopFramework === 'react'"
                    @click="setWorkshopFramework('react')"
                  >
                    React
                  </button>
                </div>
              </div>
              <pre class="code-block"><code>{{ importSnippet }}</code></pre>
              <div class="ui-actions">
                <UiButton
                  size="sm"
                  variant="secondary"
                  class="inspector-ai-md-btn"
                  :aria-label="'复制 AI Markdown：' + selectedItem.name"
                  @click="copySelectedAiMarkdown"
                >
                  <Check v-if="inspectorMdCopied" :size="13" aria-hidden="true" />
                  <FileText v-else :size="13" aria-hidden="true" />
                  {{ inspectorMdCopied ? "已复制" : "复制 AI Markdown" }}
                </UiButton>
                <UiCopyButton :text="importSnippet" label="复制导入" />
                <UiCopyButton :text="cliSnippet" label="复制 CLI" />
              </div>
            </div>
            <details v-if="selectedItem.props.length || selectedItem.events.length" class="catalog-inspector-details">
              <summary>Props ({{ selectedItem.props.length }}) · 事件 ({{ selectedItem.events.length }})</summary>
              <div class="catalog-inspector-block" style="margin-top: 8px">
                <div v-if="selectedItem.props.length" class="catalog-prop-tags">
                  <code v-for="prop in selectedItem.props" :key="prop">{{ prop }}</code>
                </div>
                <div v-if="selectedItem.events.length" class="catalog-prop-tags">
                  <code v-for="ev in selectedItem.events" :key="ev">@{{ ev }}</code>
                </div>
                <small class="muted" style="overflow-wrap: anywhere">{{ selectedItem.source }}</small>
              </div>
            </details>
          </aside>
        </div>

        <div v-if="filtered.length > 12" class="catalog-more-row">
          <UiButton size="sm" variant="secondary" @click="showAll = !showAll">
            {{
              showAll
                ? "收起（仅前 12 项）"
                : `展开全部 ${filtered.length} 项`
            }}
          </UiButton>
        </div>
      </template>
    </div>
  </UiPanel>
</template>
