<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { findZeroResultSuggestions } from "@ai-design-system/effects";
import { X } from "@lucide/vue";
import {
  UiPanel,
  UiBadge,
  UiButton,
  UiCopyButton,
  UiEmptyState,
  UiExpandableSearch,
  UiInput,
  UiSelect,
  UiTabs,
} from "@ai-design-system/ui";
import { catalogCounts } from "../catalog-meta";
import { resolveComponentRoute } from "./component-routes";

const CatalogComponentPreview = defineAsyncComponent(
  () => import("./CatalogComponentPreview.vue"),
);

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

const domainLabels: Record<string, string> = {
  all: "全部域",
  primitives: "基础原语",
  forms: "表单输入",
  navigation: "导航与选择",
  overlay: "浮层弹窗",
  overlays: "浮层弹窗",
  data: "数据与表格",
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
  navigate: [target: string | { view: string; component?: string }];
}>();

const items = ref<CatalogIndexItem[]>([]);
const loading = ref(true);
const loadError = ref("");
const query = ref("");
const quickSearch = ref("");
const framework = ref<"all" | "vue" | "react">("all");
const layerFilter = ref("all");
const domainFilter = ref("all");
const showAll = ref(false);
const selectedId = ref<string>("vue:UiAppearancePicker");
const searchFieldRef = ref<HTMLElement | null>(null);
const exactPreviewCount = ref<number | null>(null);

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

function handleSlashShortcut(event: KeyboardEvent) {
  if (
    event.key !== "/" ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.isComposing
  ) {
    return;
  }
  const target = event.target as HTMLElement | null;
  const tag = target?.tagName;
  if (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target?.isContentEditable
  ) {
    return;
  }
  const input = searchFieldRef.value?.querySelector<HTMLInputElement>("input");
  if (!input) return;
  event.preventDefault();
  input.focus();
}

async function loadIndex() {
  loading.value = true;
  loadError.value = "";
  try {
    const mod = await import("../catalog-index.json");
    items.value = (mod.default ?? mod) as CatalogIndexItem[];
  } catch (err) {
    loadError.value =
      err instanceof Error ? err.message : "组件索引加载失败，请重试。";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadIndex();
  window.addEventListener("keydown", handleSlashShortcut);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleSlashShortcut);
});

const availableDomains = computed(() => {
  const seen = new Set<string>();
  for (const item of items.value) {
    if (framework.value === "all" || item.framework === framework.value) {
      seen.add(item.domain);
    }
  }
  return [
    { value: "all", label: "全部业务域" },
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
    minScore: 0.34,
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
  const { view } = resolveComponentRoute(item.name, item.domain, item.layer);
  emit("navigate", { view, component: item.name });
}

const importSnippet = computed(() => {
  const item = selectedItem.value;
  if (!item) return "";
  const cssLayer =
    item.layer === "ai"
      ? "ai.css"
      : item.layer === "effects"
        ? "effects.css"
        : item.layer === "studio"
          ? "studio.css"
          : "core.css";
  const pkgPrefix =
    item.framework === "vue" ? "@ai-design-system/ui" : "@ai-design-system/react";
  return [
    `import { ${item.name} } from '${item.importPath}'`,
    `import '${pkgPrefix}/tokens.css'`,
    `import '${pkgPrefix}/${cssLayer}'`,
    `import '${pkgPrefix}/languages.css'`,
  ].join("\n");
});

const cliSnippet = computed(() => {
  const item = selectedItem.value;
  if (!item) return "";
  return `npm run ui -- show --framework ${item.framework} ${item.name}`;
});

function applyQuickTag(tag: string) {
  query.value = tag;
  showAll.value = false;
}

function resetFilters() {
  query.value = "";
  quickSearch.value = "";
  framework.value = "all";
  layerFilter.value = "all";
  domainFilter.value = "all";
  showAll.value = false;
}
function clearSearchQuery() {
  query.value = "";
  quickSearch.value = "";
  void nextTick(() => searchFieldRef.value?.querySelector<HTMLInputElement>("input")?.focus());
}
function onSearchInputKeyDown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Escape" && (query.value || quickSearch.value)) {
    event.preventDefault();
    query.value = "";
    quickSearch.value = "";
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
    title="全组件检索与接口速查"
    :description="`覆盖全部 ${catalogCounts.vue} Vue + ${catalogCounts.react} React（共 ${catalogCounts.total} 导出）；按需异步索引，点击卡片查看分层导入与 Props`"
  >
    <template #actions>
      <div class="ui-actions" style="flex-wrap: wrap; max-width: 100%">
        <UiExpandableSearch
          v-model="quickSearch"
          label="顶栏快捷检索组件"
          placeholder="快捷搜索组件（如 UiAppearancePicker）..."
          @submit="query = $event"
        />
        <UiButton size="sm" variant="ghost" @click="emit('navigate', 'themes')">
          外观与对比 ↗
        </UiButton>
      </div>
    </template>

    <div class="catalog-search-shell">
      <div role="search" aria-label="组件索引检索" class="catalog-search-controls">
        <div ref="searchFieldRef" class="catalog-search-input-wrap" style="min-width: 0">
          <UiInput
            v-model="query"
            type="search"
            label="按组件名、场景或关键词搜索"
            placeholder="按 / 聚焦搜索：UiAppearancePicker、毛玻璃、kanban..."
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="search"
            @keydown="onSearchInputKeyDown"
          />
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
          label="导出分层"
          :options="[
            { value: 'all', label: '全部分层' },
            { value: 'core', label: 'core 核心组件' },
            { value: 'ai', label: 'ai 对话与助手' },
            { value: 'effects', label: 'effects 动效背景' },
            { value: 'studio', label: 'studio 栖间空间' },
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
          <span class="muted small">热词：</span>
          <UiButton
            v-for="tag in [
              'UiAppearancePicker',
              'UiPageHeader',
              'UiExpandableSearch',
              'UiFocusCards',
              'maas',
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

      <p v-if="loadError" class="demo-result" role="alert">
        {{ loadError }}
        <UiButton size="sm" @click="loadIndex">重试加载索引</UiButton>
      </p>
      <p v-else-if="loading" class="muted small" role="status">
        正在按需加载 {{ catalogCounts.total }} 个组件索引...
      </p>
      <template v-else>
        <div class="catalog-search-meta">
          <div class="catalog-search-meta-left">
            <span class="muted small">
              匹配到 <strong>{{ filtered.length }}</strong> 个组件导出
              <template v-if="activeQuery">（关键词：{{ activeQuery }}）</template>
            </span>
            <UiBadge v-if="exactPreviewCount !== null" tone="success">
              真机预览 {{ exactPreviewCount }} / {{ catalogCounts.vue }} ({{ previewCoveragePercent }}%)
            </UiBadge>
            <UiBadge v-else tone="info">真机预览 {{ catalogCounts.vue }} 组件装载中…</UiBadge>
            <span v-if="filtered.length" class="catalog-kbd-tip">↑↓ 切换预览 · ↵ 跳转演示</span>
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
          title="没有精确匹配的组件"
          :description="
            rescueSuggestions.length
              ? `未找到「${activeQuery}」的精确匹配，已为你匹配最接近的候选组件：`
              : '尝试使用英文组件名（如 UiGhostInput、UiQrCode）或中文场景词（如 审批、看板、幽灵补全）。'
          "
        >
          <div v-if="rescueSuggestions.length" class="zero-rescue-row">
            <UiButton
              v-for="cand in rescueSuggestions"
              :key="cand.id"
              size="sm"
              variant="ghost"
              @click="applyQuickTag(cand.name)"
            >
              {{ cand.name }}
            </UiButton>
          </div>
          <UiButton size="sm" variant="primary" @click="resetFilters">
            显示全部 {{ catalogCounts.total }} 个组件
          </UiButton>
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
              <UiBadge color="blue">
                {{ domainLabels[selectedItem.domain] || selectedItem.domain }}
              </UiBadge>
            </div>
            <p class="muted small">{{ selectedItem.purpose }}</p>
            <CatalogComponentPreview
              :item="selectedItem"
              @open-demo="openComponentDemo(selectedItem)"
              @coverage="handlePreviewCoverage"
            />
            <div class="catalog-inspector-block">
              <span class="small muted">推荐分层导入</span>
              <pre class="code-block"><code>{{ importSnippet }}</code></pre>
              <div class="ui-actions">
                <UiCopyButton :text="importSnippet" label="复制导入代码" />
                <UiCopyButton :text="cliSnippet" label="复制 CLI 查询" />
              </div>
            </div>
            <div v-if="selectedItem.props.length" class="catalog-inspector-block">
              <span class="small muted">主要 Props</span>
              <div class="catalog-prop-tags">
                <code v-for="prop in selectedItem.props" :key="prop">{{ prop }}</code>
              </div>
            </div>
            <div v-if="selectedItem.events.length" class="catalog-inspector-block">
              <span class="small muted">事件 / 回调</span>
              <div class="catalog-prop-tags">
                <code v-for="ev in selectedItem.events" :key="ev">{{ ev }}</code>
              </div>
            </div>
            <p class="muted small" style="margin: 0; overflow-wrap: anywhere">
              源码：<code>{{ selectedItem.source }}</code>
            </p>
          </aside>
        </div>

        <div v-if="filtered.length > 12" class="catalog-more-row">
          <UiButton size="sm" variant="secondary" @click="showAll = !showAll">
            {{
              showAll
                ? "收起列表（仅看前 12 项）"
                : `展开全部 ${filtered.length} 个匹配结果`
            }}
          </UiButton>
        </div>
      </template>
    </div>
  </UiPanel>
</template>
