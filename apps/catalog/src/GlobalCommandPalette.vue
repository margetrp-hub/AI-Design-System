<script lang="ts">
interface ComponentEntry {
  id: string;
  name: string;
  framework: "vue" | "react";
  layer: string;
  domain: string;
  purpose: string;
  keywords: string[];
}

let sharedCatalogCache: ComponentEntry[] | null = null;
let sharedCatalogPromise: Promise<ComponentEntry[]> | null = null;

export function prefetchCatalogIndex(): Promise<ComponentEntry[]> {
  if (sharedCatalogCache) return Promise.resolve(sharedCatalogCache);
  if (!sharedCatalogPromise) {
    sharedCatalogPromise = import("./catalog-index.json")
      .then((mod) => {
        sharedCatalogCache = (mod.default ?? mod) as ComponentEntry[];
        return sharedCatalogCache;
      })
      .catch(() => []);
  }
  return sharedCatalogPromise;
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch, type Component } from "vue";
import { findZeroResultSuggestions } from "@ai-design-system/effects";
import {
  UiBadge,
  UiDialog,
  coreDesignChoices,
  type DesignStyle,
  type Mode,
  type ThemePackName,
} from "@ai-design-system/ui";
import {
  ArrowRight,
  Link2,
  Moon,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  X,
} from "@lucide/vue";
import { curatedFlagshipThemes, groups } from "./library";
import { resolveComponentRoute } from "./examples/component-routes";

type CommandItem =
  | {
      key: string;
      group: "actions" | "pages" | "components" | "rescue";
      title: string;
      subtitle: string;
      badge?: string;
      shortcut?: string;
      icon?: Component;
      run: () => void;
    };

const open = defineModel<boolean>("open", { default: false });

const props = defineProps<{
  activeView: string;
  mode: Mode;
  visualLanguage: DesignStyle;
  activePack?: string;
  icons: Record<string, Component>;
}>();

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string }];
  toggleMode: [];
  selectDesign: [design: DesignStyle];
  selectPack: [pack: ThemePackName];
  resetAppearance: [];
  copyCurrentUrl: [];
}>();

const query = ref("");
const activeIndex = ref(0);
const inputEl = ref<HTMLInputElement | null>(null);
const listEl = ref<HTMLElement | null>(null);
const indexItems = ref<ComponentEntry[]>(sharedCatalogCache ?? []);
const indexLoaded = ref(Boolean(sharedCatalogCache));

async function ensureIndexLoaded() {
  if (indexLoaded.value) return;
  indexItems.value = await prefetchCatalogIndex();
  indexLoaded.value = true;
}

const quickActions = computed<CommandItem[]>(() => {
  const base: CommandItem[] = [
    {
      key: "action:toggle-mode",
      group: "actions",
      title: props.mode === "light" ? "切换为深色模式" : "切换为浅色模式",
      subtitle: "全站明暗主题即时切换",
      shortcut: "Alt D",
      icon: props.mode === "light" ? Moon : Sun,
      run: () => emit("toggleMode"),
    },
    {
      key: "action:copy-url",
      group: "actions",
      title: "复制当前页面直达链接",
      subtitle: "分享当前路由与演示上下文",
      icon: Link2,
      run: () => emit("copyCurrentUrl"),
    },
    {
      key: "action:reset-appearance",
      group: "actions",
      title: "恢复默认外观配置",
      subtitle: "重置视觉语言、配色与字号",
      icon: RotateCcw,
      run: () => emit("resetAppearance"),
    },
  ];
  const flagshipPacks: CommandItem[] = curatedFlagshipThemes.map((pack) => ({
    key: `action:pack:${pack.id}`,
    group: "actions",
    title: `精选主风格 · ${pack.label}`,
    subtitle: pack.craftNote,
    badge: props.activePack === pack.id ? "当前" : "精选",
    icon: Sparkles,
    run: () => emit("selectPack", pack.id),
  }));
  const designs: CommandItem[] = coreDesignChoices.map(([id, label]) => ({
    key: `action:design:${id}`,
    group: "actions",
    title: `扩展风格 · ${label}`,
    subtitle: "切换整站视觉语言与材质预设",
    badge: props.visualLanguage === id ? "当前" : "风格",
    icon: Sparkles,
    run: () => emit("selectDesign", id),
  }));
  const q = query.value.trim().toLocaleLowerCase();
  if (!q) return [...base, ...flagshipPacks];
  return [...base, ...flagshipPacks, ...designs].filter((item) =>
    `${item.title} ${item.subtitle}`.toLocaleLowerCase().includes(q),
  );
});

const pageItems = computed<CommandItem[]>(() => {
  const q = query.value.trim().toLocaleLowerCase();
  return groups
    .filter((g) => {
      if (!q) return true;
      return `${g.label} ${g.title} ${g.id} ${g.short}`
        .toLocaleLowerCase()
        .includes(q);
    })
    .slice(0, q ? 8 : 6)
    .map((g) => ({
      key: `page:${g.id}`,
      group: "pages" as const,
      title: g.label,
      subtitle: g.short || g.description,
      badge: props.activeView === g.id ? "当前" : undefined,
      icon: props.icons[g.id],
      run: () => emit("navigate", g.id),
    }));
});

const componentItems = computed<CommandItem[]>(() => {
  const q = query.value.trim().toLocaleLowerCase();
  if (!q || !indexLoaded.value) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const seen = new Set<string>();
  const matches: CommandItem[] = [];
  for (const item of indexItems.value) {
    if (seen.has(item.name)) continue;
    const hay = `${item.name} ${item.purpose} ${item.domain} ${item.keywords.join(" ")}`.toLocaleLowerCase();
    if (!terms.every((t) => hay.includes(t))) continue;
    seen.add(item.name);
    const { view } = resolveComponentRoute(item.name, item.domain, item.layer);
    matches.push({
      key: `comp:${item.name}`,
      group: "components",
      title: item.name,
      subtitle: item.purpose,
      badge: item.layer,
      run: () => emit("navigate", { view, component: item.name }),
    });
    if (matches.length >= 12) break;
  }
  return matches;
});

const rescueItems = computed<CommandItem[]>(() => {
  const q = query.value.trim();
  if (
    !q ||
    quickActions.value.length > 0 ||
    pageItems.value.length > 0 ||
    componentItems.value.length > 0
  ) {
    return [];
  }
  const uniqueComponents: ComponentEntry[] = [];
  const seen = new Set<string>();
  for (const item of indexItems.value) {
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    uniqueComponents.push(item);
  }
  const matchedComps = findZeroResultSuggestions(q, uniqueComponents, {
    limit: 5,
    minScore: 0.34,
    getText: (item) => [item.name, item.purpose, ...item.keywords],
  }).map<CommandItem>((item) => {
    const { view } = resolveComponentRoute(item.name, item.domain, item.layer);
    return {
      key: `rescue:comp:${item.name}`,
      group: "rescue",
      title: item.name,
      subtitle: item.purpose,
      badge: "近似推荐",
      run: () => emit("navigate", { view, component: item.name }),
    };
  });
  if (matchedComps.length) return matchedComps;
  return findZeroResultSuggestions(q, groups, {
    limit: 4,
    minScore: 0.3,
    getText: (g) => [g.label, g.title, g.id, g.short || ""],
  }).map<CommandItem>((g) => ({
    key: `rescue:page:${g.id}`,
    group: "rescue",
    title: g.label,
    subtitle: g.short || g.description,
    badge: "页面推荐",
    icon: props.icons[g.id],
    run: () => emit("navigate", g.id),
  }));
});

const sections = computed(() => {
  const list: Array<{ id: string; label: string; items: CommandItem[] }> = [];
  if (quickActions.value.length) {
    list.push({ id: "actions", label: "快捷操作", items: quickActions.value });
  }
  if (pageItems.value.length) {
    list.push({ id: "pages", label: "工坊页面", items: pageItems.value });
  }
  if (componentItems.value.length) {
    list.push({
      id: "components",
      label: "直达组件演示",
      items: componentItems.value,
    });
  }
  if (rescueItems.value.length) {
    list.push({
      id: "rescue",
      label: "未精确命中 · 你可能想找",
      items: rescueItems.value,
    });
  }
  return list;
});

const flatItems = computed(() => sections.value.flatMap((s) => s.items));

function flatIndexOf(key: string): number {
  return flatItems.value.findIndex((item) => item.key === key);
}

function executeItem(item: CommandItem | undefined) {
  if (!item) return;
  open.value = false;
  item.run();
}

function scrollActiveIntoView() {
  void nextTick(() => {
    const active = listEl.value?.querySelector<HTMLElement>(
      `[data-cmd-index="${activeIndex.value}"]`,
    );
    active?.scrollIntoView({ block: "nearest" });
  });
}

function onInputKeyDown(event: KeyboardEvent) {
  if (event.isComposing) return;
  const total = flatItems.value.length;
  if (!total) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value + 1) % total;
    scrollActiveIntoView();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeIndex.value = (activeIndex.value - 1 + total) % total;
    scrollActiveIntoView();
  } else if (event.key === "Enter") {
    event.preventDefault();
    executeItem(flatItems.value[activeIndex.value]);
  }
}

watch(flatItems, () => {
  activeIndex.value = 0;
});

watch(open, (next) => {
  if (!next) return;
  query.value = "";
  activeIndex.value = 0;
  void ensureIndexLoaded();
  const isCoarse =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)").matches;
  if (!isCoarse) {
    void nextTick(() => inputEl.value?.focus());
  }
});
</script>

<template>
  <UiDialog
    v-model:open="open"
    title="全局命令面板"
    description="跳转页面、切换主题或搜索组件演示；使用 ↑↓ 与 Enter 快速执行。"
  >
    <div class="cmd-palette">
      <div class="cmd-palette-input-wrap">
        <Search :size="15" class="cmd-palette-search-icon" aria-hidden="true" />
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          class="cmd-palette-input"
          aria-label="搜索命令、页面或组件"
          placeholder="搜索页面、组件或快捷操作…"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="search"
          @keydown="onInputKeyDown"
        />
        <button
          v-if="query"
          type="button"
          class="search-clear-btn"
          aria-label="清空搜索"
          @click="
            query = '';
            inputEl?.focus();
          "
        >
          <X :size="13" />
        </button>
        <kbd class="cmd-palette-esc" aria-hidden="true">Esc</kbd>
      </div>

      <div
        ref="listEl"
        class="cmd-palette-results"
        role="listbox"
        aria-label="命令结果"
      >
        <div v-if="!flatItems.length" class="cmd-palette-empty" role="status">
          <p>没有匹配的页面、组件或快捷命令，试试以下热门入口：</p>
          <div class="cmd-palette-rescue-chips">
            <button
              v-for="tag in ['UiGhostInput', 'UiQrCode', 'UiDataTable', 'UiApprovalCard']"
              :key="tag"
              type="button"
              class="cmd-palette-reset-btn"
              @click="
                query = tag;
                inputEl?.focus();
              "
            >
              {{ tag }}
            </button>
            <button
              v-if="query"
              type="button"
              class="cmd-palette-reset-btn"
              @click="
                query = '';
                inputEl?.focus();
              "
            >
              清空关键词
            </button>
          </div>
        </div>
        <div
          v-for="section in sections"
          :key="section.id"
          class="cmd-palette-section"
        >
          <div class="cmd-palette-group-title">{{ section.label }}</div>
          <button
            v-for="item in section.items"
            :key="item.key"
            type="button"
            role="option"
            :aria-selected="flatIndexOf(item.key) === activeIndex"
            :data-cmd-index="flatIndexOf(item.key)"
            :data-highlighted="
              flatIndexOf(item.key) === activeIndex ? 'true' : undefined
            "
            class="cmd-palette-item"
            @mouseenter="activeIndex = flatIndexOf(item.key)"
            @click="executeItem(item)"
          >
            <span class="cmd-palette-item-main">
              <component
                :is="item.icon"
                v-if="item.icon"
                :size="15"
                class="cmd-palette-item-icon"
                aria-hidden="true"
              />
              <ArrowRight
                v-else
                :size="14"
                class="cmd-palette-item-icon"
                aria-hidden="true"
              />
              <span class="cmd-palette-item-copy">
                <strong>{{ item.title }}</strong>
                <small>{{ item.subtitle }}</small>
              </span>
            </span>
            <span class="cmd-palette-item-meta">
              <UiBadge v-if="item.badge">{{ item.badge }}</UiBadge>
              <kbd v-if="item.shortcut">{{ item.shortcut }}</kbd>
            </span>
          </button>
        </div>
      </div>
    </div>
  </UiDialog>
</template>
