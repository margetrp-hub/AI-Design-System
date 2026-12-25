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
  type Density,
  type DesignStyle,
  type Mode,
  type ThemePackName,
} from "@ai-design-system/ui";
import {
  ArrowRight,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Link2,
  Moon,
  Rows3,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Undo2,
  X,
} from "@lucide/vue";
import { curatedFlagshipThemes, groups } from "./library";
import { resolveComponentRoute } from "./examples/component-routes";
import {
  WORKSHOP_INTENTS,
  buildSystemAiMarkdown,
  copyClipboardText,
  getLlmsTxtHref,
  latestUndoEntry,
  notifyWorkshopToast,
  setWorkshopFramework,
  undoLastWorkshopAction,
  workshopFramework,
  type WorkshopIntentRecipe,
} from "./workshop-context";

type CommandItem = {
  key: string;
  group: "intents" | "actions" | "pages" | "components" | "rescue";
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
  density: Density;
  visualLanguage: DesignStyle;
  activePack?: string;
  icons: Record<string, Component>;
}>();

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
  toggleMode: [];
  toggleDensity: [];
  selectDesign: [design: DesignStyle];
  selectPack: [pack: ThemePackName];
  resetAppearance: [];
  copyCurrentUrl: [];
  copyInstallCommand: [];
}>();

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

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

function runIntent(intent: WorkshopIntentRecipe) {
  if (intent.pack) {
    emit("selectPack", intent.pack);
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

const intentItems = computed<CommandItem[]>(() => {
  const q = query.value.trim().toLocaleLowerCase();
  return WORKSHOP_INTENTS.map<CommandItem>((intent) => ({
    key: `intent:${intent.id}`,
    group: "intents",
    title: intent.label,
    subtitle: intent.meta,
    badge: intent.pack ? "换肤" : "意图",
    icon: Compass,
    run: () => runIntent(intent),
  })).filter((item) => {
    if (!q) return true;
    return `${item.title} ${item.subtitle}`.toLocaleLowerCase().includes(q);
  });
});

const quickActions = computed<CommandItem[]>(() => {
  const nextFw = workshopFramework.value === "vue" ? "react" : "vue";
  const curFwLabel = workshopFramework.value === "vue" ? "Vue 3" : "React";
  const undo = latestUndoEntry.value;
  const base: CommandItem[] = [
    ...(undo
      ? [
          {
            key: "action:undo",
            group: "actions" as const,
            title: `撤销 · ${undo.title}`,
            subtitle: "回滚上一步变更",
            shortcut: isMac ? "⌘Z" : "Ctrl Z",
            icon: Undo2,
            run: () => {
              undoLastWorkshopAction();
            },
          },
        ]
      : []),
    {
      key: "action:toggle-framework",
      group: "actions",
      title: nextFw === "react" ? "切换为 React 视角" : "切换为 Vue 视角",
      subtitle: `当前代码上下文：${curFwLabel}`,
      badge: curFwLabel,
      icon: Code2,
      run: () => setWorkshopFramework(nextFw),
    },
    {
      key: "action:toggle-mode",
      group: "actions",
      title: props.mode === "light" ? "切换深色模式" : "切换浅色模式",
      subtitle: "全站明暗即时切换",
      shortcut: "Alt D",
      icon: props.mode === "light" ? Moon : Sun,
      run: () => emit("toggleMode"),
    },
    {
      key: "action:toggle-density",
      group: "actions",
      title: props.density === "compact" ? "切换舒适密度" : "切换紧凑密度",
      subtitle: `当前：${props.density === "compact" ? "紧凑" : "舒适"}`,
      icon: Rows3,
      run: () => emit("toggleDensity"),
    },
    {
      key: "action:copy-ai-markdown",
      group: "actions",
      title: `复制 ${curFwLabel} AI 规范 (Markdown)`,
      subtitle: "安装 · 分层导入 · Agent 令牌守则",
      badge: "AI MD",
      icon: FileText,
      run: () => {
        void copyClipboardText(
          buildSystemAiMarkdown(workshopFramework.value),
        ).then((ok) => {
          notifyWorkshopToast({
            title: ok ? "已复制 AI Markdown" : "复制失败",
            description: ok ? `${curFwLabel} · 接入规范` : undefined,
            tone: ok ? "success" : "warning",
          });
        });
      },
    },
    {
      key: "action:open-llms-txt",
      group: "actions",
      title: "打开 llms.txt（AI 全量索引）",
      subtitle: "机器可读 Core 30 与风格索引",
      badge: "llms.txt",
      icon: ExternalLink,
      run: () => {
        if (typeof window !== "undefined") {
          window.open(getLlmsTxtHref(), "_blank", "noopener");
        }
        notifyWorkshopToast({
          title: "已打开 llms.txt",
          tone: "info",
        });
      },
    },
    {
      key: "action:copy-install",
      group: "actions",
      title: `复制 ${curFwLabel} 安装命令`,
      subtitle: "5 个离线 .tgz 依赖包",
      icon: Copy,
      run: () => emit("copyInstallCommand"),
    },
    {
      key: "action:reset-appearance",
      group: "actions",
      title: "重置默认外观",
      subtitle: "支持 ⌘Z 一键撤销",
      icon: RotateCcw,
      run: () => emit("resetAppearance"),
    },
    {
      key: "action:copy-url",
      group: "actions",
      title: "复制当前页面链接",
      subtitle: "保留锚点与演示参数",
      icon: Link2,
      run: () => emit("copyCurrentUrl"),
    },
  ];
  const flagshipPacks: CommandItem[] = curatedFlagshipThemes.map((pack) => ({
    key: `action:pack:${pack.id}`,
    group: "actions",
    title: `主风格 · ${pack.label}`,
    subtitle: pack.craftNote,
    badge: props.activePack === pack.id ? "当前" : "精选",
    icon: Sparkles,
    run: () => emit("selectPack", pack.id),
  }));
  const designs: CommandItem[] = coreDesignChoices.map(([id, label]) => ({
    key: `action:design:${id}`,
    group: "actions",
    title: `风格 · ${label}`,
    subtitle: id,
    badge: props.visualLanguage === id ? "当前" : undefined,
    icon: Sparkles,
    run: () => emit("selectDesign", id),
  }));
  const q = query.value.trim().toLocaleLowerCase();
  if (!q) return [...flagshipPacks, ...base];
  return [...flagshipPacks, ...base, ...designs].filter((item) =>
    `${item.title} ${item.subtitle}`.toLocaleLowerCase().includes(q),
  );
});

const pageItems = computed<CommandItem[]>(() => {
  const q = query.value.trim().toLocaleLowerCase();
  const homeEntry: CommandItem = {
    key: "page:home",
    group: "pages",
    title: "品牌首页",
    subtitle: "OHLao Craft UI 官网首页与活组件舞台",
    badge: props.activeView === "home" ? "当前" : undefined,
    icon: Compass,
    run: () => emit("navigate", "home"),
  };
  const showHome = !q || "首页 home landing 品牌首页 官网".includes(q);
  const mapped = groups
    .filter((g) => {
      if (!q) return true;
      return `${g.label} ${g.title} ${g.id} ${g.short}`
        .toLocaleLowerCase()
        .includes(q);
    })
    .slice(0, q ? 8 : 5)
    .map((g) => ({
      key: `page:${g.id}`,
      group: "pages" as const,
      title: g.label,
      subtitle: g.short,
      badge: props.activeView === g.id ? "当前" : undefined,
      icon: props.icons[g.id],
      run: () => emit("navigate", g.id),
    }));
  return showHome ? [homeEntry, ...mapped] : mapped;
});

const componentItems = computed<CommandItem[]>(() => {
  const q = query.value.trim().toLocaleLowerCase();
  if (!q || !indexLoaded.value) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const preferredFw = workshopFramework.value;
  const ordered = [...indexItems.value].sort((a, b) =>
    a.framework === preferredFw && b.framework !== preferredFw
      ? -1
      : b.framework === preferredFw && a.framework !== preferredFw
        ? 1
        : 0,
  );
  const seen = new Set<string>();
  const matches: CommandItem[] = [];
  for (const item of ordered) {
    if (seen.has(item.name)) continue;
    const hay = `${item.name} ${item.purpose} ${item.domain} ${item.keywords.join(" ")}`.toLocaleLowerCase();
    if (!terms.every((t) => hay.includes(t))) continue;
    seen.add(item.name);
    matches.push({
      key: `comp:${item.name}`,
      group: "components",
      title: item.name,
      subtitle: item.purpose,
      badge: `${item.framework.toUpperCase()} · ${item.layer}`,
      run: () => emit("navigate", { view: "component", component: item.name, page: true }),
    });
    if (matches.length >= 12) break;
  }
  return matches;
});

const rescueSuggestions = computed<string[]>(() => {
  const q = query.value.trim();
  if (!q || !indexItems.value.length) return [];
  const uniqueNames: Array<{ name: string; keywords: string[]; purpose: string }> = [];
  const seen = new Set<string>();
  for (const item of indexItems.value) {
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    uniqueNames.push(item);
  }
  return findZeroResultSuggestions(q, uniqueNames, {
    limit: 4,
    minScore: 0.2,
    getText: (item) => [item.name, item.purpose, ...item.keywords],
  }).map((i) => i.name);
});

const rescueItems = computed<CommandItem[]>(() => {
  const q = query.value.trim();
  if (
    !q ||
    intentItems.value.length > 0 ||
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
    limit: 4,
    minScore: 0.24,
    getText: (item) => [item.name, item.purpose, ...item.keywords],
  }).map<CommandItem>((item) => {
    const { view } = resolveComponentRoute(item.name, item.domain, item.layer);
    return {
      key: `rescue:comp:${item.name}`,
      group: "rescue",
      title: item.name,
      subtitle: item.purpose,
      badge: "纠错推荐",
      run: () => emit("navigate", { view, component: item.name }),
    };
  });
  if (matchedComps.length) return matchedComps;
  return findZeroResultSuggestions(q, groups, {
    limit: 3,
    minScore: 0.24,
    getText: (g) => [g.label, g.title, g.id, g.short || ""],
  }).map<CommandItem>((g) => ({
    key: `rescue:page:${g.id}`,
    group: "rescue",
    title: g.label,
    subtitle: g.short,
    badge: "近似频道",
    icon: props.icons[g.id],
    run: () => emit("navigate", g.id),
  }));
});

const sections = computed(() => {
  const list: Array<{ id: string; label: string; items: CommandItem[] }> = [];
  if (intentItems.value.length) {
    list.push({ id: "intents", label: "意图直达", items: intentItems.value });
  }
  if (quickActions.value.length) {
    list.push({ id: "actions", label: "指令动作", items: quickActions.value });
  }
  if (componentItems.value.length) {
    list.push({
      id: "components",
      label: "匹配组件",
      items: componentItems.value,
    });
  }
  if (pageItems.value.length) {
    list.push({ id: "pages", label: "工坊频道", items: pageItems.value });
  }
  if (rescueItems.value.length) {
    list.push({
      id: "rescue",
      label: "相近纠错",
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
  if (event.key === "Escape" && query.value) {
    event.preventDefault();
    event.stopPropagation();
    query.value = "";
    return;
  }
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
  <UiDialog v-model:open="open" title="全局指令">
    <div class="cmd-palette">
      <div class="cmd-palette-input-wrap">
        <Search :size="15" class="cmd-palette-search-icon" aria-hidden="true" />
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          class="cmd-palette-input"
          aria-label="搜索命令、页面或组件"
          placeholder="输入意图、动作或组件名…"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="go"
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
          <p>未找到「{{ query }}」</p>
          <div v-if="rescueSuggestions.length" class="cmd-palette-rescue-chips">
            <button
              v-for="cand in rescueSuggestions"
              :key="cand"
              type="button"
              class="cmd-palette-reset-btn"
              @click="
                query = cand;
                inputEl?.focus();
              "
            >
              试试 {{ cand }}
            </button>
          </div>
          <div class="cmd-palette-rescue-chips">
            <button
              v-for="intent in WORKSHOP_INTENTS.slice(0, 4)"
              :key="intent.id"
              type="button"
              class="cmd-palette-reset-btn"
              @click="
                open = false;
                runIntent(intent);
              "
            >
              {{ intent.label }}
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
              清空 (Esc)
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
