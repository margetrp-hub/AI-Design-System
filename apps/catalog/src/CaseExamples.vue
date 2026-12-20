<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { findZeroResultSuggestions } from "@ai-design-system/effects";
import { ArrowLeft, ArrowUpRight, Moon, Search, Sun, X } from "@lucide/vue";
import {
  UiViewportFrame,
  UiButton,
  UiCopyButton,
  type Density,
  type DesignStyle,
  type Mode,
} from "@ai-design-system/ui";
import UiDesignCase from "./cases/DesignCase.vue";
import { designCases } from "./cases/design-cases";
import "./cases.css";
import "./cases/design-cases.css";
import { vueSourceMap } from "./catalog-sources";
import {
  pushWorkshopUndo,
  setWorkshopFramework,
  workshopFramework,
} from "./workshop-context";

const DESIGN_FILTERS: ReadonlyArray<{ id: "全部" | DesignStyle; label: string }> = [
  { id: "全部", label: "全部风格" },
  { id: "base", label: "静序" },
  { id: "ios", label: "液态" },
  { id: "glass", label: "霜降" },
  { id: "material", label: "彩阶" },
  { id: "geist", label: "墨界" },
  { id: "carbon", label: "格构" },
  { id: "atelier", label: "织光" },
  { id: "astryx", label: "素构" },
  { id: "brutal", label: "波普" },
  { id: "nexus", label: "玄枢" },
  { id: "bento", label: "便当" },
  { id: "obsidian", label: "曜石" },
];

const DESIGN_LABELS: Record<DesignStyle, string> = {
  base: "静序",
  ios: "液态",
  glass: "霜降",
  material: "彩阶",
  geist: "墨界",
  carbon: "格构",
  atelier: "织光",
  astryx: "素构",
  brutal: "波普",
  nexus: "玄枢",
  bento: "便当",
  obsidian: "曜石",
};

const categories = [
  "全部",
  ...new Set(designCases.map((item) => item.category)),
];
const filter = ref("全部"),
  designFilter = ref<"全部" | DesignStyle>("全部"),
  query = ref(""),
  selected = ref("");
const panel = ref<"preview" | "use">("preview");
const exportTab = ref<"code" | "ai" | "contract">("code");
const previewDesign = ref<DesignStyle | "default">("default");
const previewMode = ref<Mode | "default">("default");
const previewDensity = ref<Density | "default">("default");

const gallery = ref<HTMLElement>(),
  detail = ref<HTMLElement>();
let galleryScroll = 0;

const results = computed(() => {
  const term = query.value.trim().toLocaleLowerCase();
  return designCases.filter(
    (item) =>
      (filter.value === "全部" || item.category === filter.value) &&
      (designFilter.value === "全部" || item.theme.design === designFilter.value) &&
      [
        item.name,
        item.brand,
        item.category,
        item.theme.design ?? "",
        item.description,
        item.action,
        ...item.signature,
        ...item.components,
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(term),
  );
});

const caseRescueSuggestions = computed(() => {
  if (results.value.length || !query.value.trim()) return [];
  return findZeroResultSuggestions(query.value.trim(), [...designCases], {
    limit: 3,
    minScore: 0.2,
    getText: (item) => [item.name, item.brand, item.category, ...item.components],
  });
});

const current = computed(() =>
  designCases.find((item) => item.id === selected.value),
);
const filtered = computed(
  () => filter.value !== "全部" || designFilter.value !== "全部" || !!query.value.trim(),
);
watch(
  [selected, current],
  ([sel, cur]) => {
    if (sel && cur) {
      document.title = `${cur.name} · 案例 · OHLao Craft UI`;
    } else {
      document.title = "案例库 · OHLao Craft UI";
    }
  },
  { immediate: true },
);

function caseHref(id = "") {
  const params = new URLSearchParams();
  if (filter.value !== "全部") params.set("type", filter.value);
  if (designFilter.value !== "全部") params.set("design", designFilter.value);
  if (query.value) params.set("q", query.value);
  return (
    "#cases" +
    (id ? "/" + id : "") +
    (params.size ? "?" + params.toString() : "")
  );
}

const src = computed(() => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("case", selected.value);
  if (previewDesign.value !== "default") url.searchParams.set("design", previewDesign.value);
  if (previewMode.value !== "default") url.searchParams.set("mode", previewMode.value);
  if (previewDensity.value !== "default") url.searchParams.set("density", previewDensity.value);
  return url.href;
});

const shareUrl = computed(
  () => new URL(caseHref(selected.value), location.href).href,
);

const activeDesignId = computed<DesignStyle>(
  () => (previewDesign.value === "default" ? current.value?.theme.design ?? "base" : previewDesign.value),
);

const code = computed(() => {
  const names = (current.value?.components ?? ["UiTheme", "UiLayout"]).join(", ");
  const d = activeDesignId.value;
  if (workshopFramework.value === "react") {
    return [
      `/* 案例样板：${selected.value} */`,
      `import { UiTheme, ${names} } from '@ai-design-system/react'`,
      `import '@ai-design-system/styles/core.css'`,
      `import '@ai-design-system/styles/languages/${d}.css'`,
      ``,
      `export default function CaseTemplate() {`,
      `  return (`,
      `    <UiTheme theme={{ design: "${d}" }}>`,
      `      {/* ${current.value?.name ?? selected.value} */}`,
      `    </UiTheme>`,
      `  )`,
      `}`,
    ].join("\n");
  }
  return (
    `<script setup lang="ts">\n/* 案例样板：${selected.value} */\nimport { UiTheme, ${names} } from '@ai-design-system/ui'\nimport '@ai-design-system/styles/core.css'\nimport '@ai-design-system/styles/languages/${d}.css'\n<` +
    `/script>\n\n<template>\n  <UiTheme design="${d}">\n    <!-- ${current.value?.name ?? selected.value} -->\n  </UiTheme>\n</template>`
  );
});

const brief = computed(() =>
  current.value
    ? [
        `使用 ai-design-system（${DESIGN_LABELS[activeDesignId.value]} · ${activeDesignId.value}），参考「${current.value.name}」：${shareUrl.value}`,
        `设计契约：skills/ai-design-system/references/themes/${activeDesignId.value}.md`,
        `关键约束：${current.value.signature.join("；")}。`,
        `交互重点：${current.value.action}。`,
        `先按 ${workshopFramework.value === "react" ? "React" : "Vue 3"} 核查导出：${current.value.components.join("、")}。`,
      ].join("\n")
    : "",
);

const themeContractSnippet = computed(() => {
  const d = activeDesignId.value;
  const p = current.value?.theme.palette ?? "default";
  const m = previewMode.value === "default" ? (current.value?.theme.mode ?? "light") : previewMode.value;
  const dn = previewDensity.value === "default" ? (current.value?.theme.density ?? "comfortable") : previewDensity.value;
  return [
    `// 主题契约路径：skills/ai-design-system/references/themes/${d}.md`,
    `import "@ai-design-system/styles/core.css";`,
    `import "@ai-design-system/styles/languages/${d}.css";`,
    ``,
    `<UiTheme design="${d}" palette="${p}" mode="${m}" density="${dn}">`,
    `</UiTheme>`,
  ].join("\n");
});

function rememberPosition() {
  galleryScroll = window.scrollY;
}

async function readRoute() {
  const previous = selected.value;
  const [path, search = ""] = location.hash.slice(1).split("?");
  if (path.split("/")[0] !== "cases") return;
  const params = new URLSearchParams(search);
  selected.value = path.split("/")[1] || "";
  filter.value = categories.includes(params.get("type") || "")
    ? params.get("type")!
    : "全部";
  const dParam = params.get("design") || "全部";
  designFilter.value = DESIGN_FILTERS.some((d) => d.id === dParam)
    ? (dParam as "全部" | DesignStyle)
    : "全部";
  query.value = params.get("q") || "";
  if (selected.value === previous) return;
  panel.value = "preview";
  exportTab.value = "code";
  previewDesign.value = "default";
  previewMode.value = "default";
  previewDensity.value = "default";
  await nextTick();
  if (selected.value) {
    detail.value?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  } else if (previous) {
    gallery.value
      ?.querySelector<HTMLElement>(`[data-open="${previous}"]`)
      ?.focus({ preventScroll: true });
    window.scrollTo({ top: galleryScroll });
  }
}

function reset() {
  const prev = { q: query.value, f: filter.value, df: designFilter.value };
  query.value = "";
  filter.value = "全部";
  designFilter.value = "全部";
  if (prev.q || prev.f !== "全部" || prev.df !== "全部") {
    pushWorkshopUndo({
      title: "已清除案例筛选",
      rollback: () => {
        query.value = prev.q;
        filter.value = prev.f;
        designFilter.value = prev.df;
      },
    });
  }
}

watch([filter, designFilter, query], () =>
  history.replaceState(history.state, "", caseHref(selected.value)),
);
onMounted(() => {
  readRoute();
  window.addEventListener("hashchange", readRoute);
});
onUnmounted(() => window.removeEventListener("hashchange", readRoute));
</script>

<template>
  <section
    v-if="selected"
    ref="detail"
    tabindex="-1"
    class="case-library-detail"
  >
    <a class="case-back" :href="caseHref()"
      ><ArrowLeft :size="16" /> 返回案例库</a
    >
    <template v-if="current">
      <div class="case-detail-heading">
        <div>
          <p class="case-meta">
            {{ current.brand }} · {{ current.category }} · {{ DESIGN_LABELS[current.theme.design ?? "base"] }}
          </p>
          <h1>{{ current.name }}</h1>
        </div>
        <a class="ui-button" :href="src" target="_blank" rel="noopener"
          >独立打开 <ArrowUpRight :size="16"
        /></a>
      </div>
      <div class="case-detail-toolbar">
        <div class="case-view-switch" role="group" aria-label="案例视图">
          <button
            type="button"
            :aria-pressed="panel === 'preview'"
            @click="panel = 'preview'"
          >
            交互预览
          </button>
          <button type="button" :aria-pressed="panel === 'use'" @click="panel = 'use'">
            设计与接入
          </button>
        </div>
        <div v-show="panel === 'preview'" class="case-live-controls" role="group" aria-label="实时外观调参">
          <label class="case-control-select">
            <span>风格</span>
            <select v-model="previewDesign" aria-label="切换案例风格">
              <option value="default">默认 ({{ DESIGN_LABELS[current.theme.design ?? "base"] }})</option>
              <option v-for="opt in DESIGN_FILTERS.slice(1)" :key="opt.id" :value="opt.id">
                {{ opt.label }}
              </option>
            </select>
          </label>
          <div class="case-mode-icons" role="group" aria-label="切换案例明暗">
            <button
              type="button"
              class="case-mode-icon-btn ui-hit-expand"
              :data-active="(previewMode === 'light' || (previewMode === 'default' && current.theme.mode !== 'dark')) ? 'true' : undefined"
              :aria-pressed="previewMode === 'light' || (previewMode === 'default' && current.theme.mode !== 'dark')"
              aria-label="浅色预览"
              title="浅色预览"
              @click="previewMode = 'light'"
            >
              <Sun :size="14" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="case-mode-icon-btn ui-hit-expand"
              :data-active="(previewMode === 'dark' || (previewMode === 'default' && current.theme.mode === 'dark')) ? 'true' : undefined"
              :aria-pressed="previewMode === 'dark' || (previewMode === 'default' && current.theme.mode === 'dark')"
              aria-label="深色预览"
              title="深色预览"
              @click="previewMode = 'dark'"
            >
              <Moon :size="14" aria-hidden="true" />
            </button>
          </div>
          <label class="case-control-select">
            <span>密度</span>
            <select v-model="previewDensity" aria-label="切换案例密度">
              <option value="default">默认</option>
              <option value="comfortable">标准</option>
              <option value="compact">紧凑</option>
            </select>
          </label>
        </div>
        <div class="case-quick-actions">
          <UiCopyButton :text="brief" label="复制 AI 指令" /><UiCopyButton
            :text="shareUrl"
            label="复制案例链接"
          />
        </div>
      </div>
      <div v-show="panel === 'preview'">
        <p class="case-try"><span>试一试</span>{{ current.action }}</p>
        <UiViewportFrame :key="src" :src="src" :title="current.name" />
      </div>
      <div v-show="panel === 'use'" class="case-library-notes">
        <div>
          <h2>设计要点</h2>
          <ul>
            <li v-for="item in current.signature" :key="item">{{ item }}</li>
          </ul>
          <h3>使用的组件</h3>
          <div class="case-component-links">
            <a
              v-for="name in current.components"
              :key="name"
              :href="
                'https://github.com/margetrp-hub/AI-Design-System/blob/main/' +
                (vueSourceMap[name] ?? 'packages/ui/src/index.ts')
              "
              target="_blank"
              rel="noopener"
              >{{ name }} <ArrowUpRight :size="12"
            /></a>
          </div>
          <a :href="current.source" target="_blank" rel="noopener"
            >查看设计参考 ↗</a
          >
        </div>
        <div>
          <div class="case-export-tabs" role="tablist" aria-label="导出内容切换">
            <button
              type="button"
              role="tab"
              :aria-selected="exportTab === 'code'"
              @click="exportTab = 'code'"
            >
              组件源码
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="exportTab === 'ai'"
              @click="exportTab = 'ai'"
            >
              AI 复刻提示词
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="exportTab === 'contract'"
              @click="exportTab = 'contract'"
            >
              主题设计契约
            </button>
          </div>
          <template v-if="exportTab === 'code'">
            <div class="case-code-heading">
              <div class="demo-fw-pills" role="group" aria-label="源码框架">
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
              <UiCopyButton :text="code" label="复制源码" />
            </div>
            <pre><code>{{ code }}</code></pre>
            <a href="#install">安装组件包</a>
          </template>
          <template v-else-if="exportTab === 'ai'">
            <div class="case-code-heading">
              <h2>AI 复刻提示词</h2>
              <UiCopyButton :text="brief" label="复制提示词" />
            </div>
            <pre class="case-ai-brief">{{ brief }}</pre>
          </template>
          <template v-else>
            <div class="case-code-heading">
              <h2>单主题契约</h2>
              <UiCopyButton :text="themeContractSnippet" label="复制契约" />
            </div>
            <pre><code>{{ themeContractSnippet }}</code></pre>
          </template>
        </div>
      </div>
    </template>
    <div v-else class="case-library-empty">
      <h1>没有找到这个案例</h1>
    </div>
  </section>
  <section v-else ref="gallery" class="case-library-gallery">
    <header class="case-gallery-heading">
      <h1>案例 12 · 整页样板</h1>
      <a href="#compose">组合器 <ArrowUpRight :size="16" /></a>
    </header>
    <div class="case-library-toolbar">
      <label class="case-search"
        ><Search :size="15" aria-hidden="true" /><span class="ui-sr-only"
          >搜索案例</span
        ><input
          v-model="query"
          data-case-search-input="true"
          type="search"
          placeholder="按 / 搜索场景、风格或组件"
          aria-label="搜索案例"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="search"
          @keydown.escape="query && (query = '')"
        /><button
          v-if="query"
          type="button"
          class="search-clear-btn"
          aria-label="清空案例搜索"
          @click.stop.prevent="query = ''"
        >
          <X :size="13" />
        </button></label
      >
      <div class="case-categories" role="group" aria-label="案例类型">
        <button
          v-for="category in categories"
          :key="category"
          type="button"
          :aria-pressed="filter === category"
          @click="filter = category"
        >
          {{ category
          }}<span v-if="category !== '全部'">{{
            designCases.filter((item) => item.category === category).length
          }}</span>
        </button>
      </div>
      <span v-if="filtered" class="case-result-count" role="status">{{
        `${results.length} 项`
      }}</span>
      <button v-if="filtered" type="button" class="case-clear" @click="reset">
        <X :size="14" />清除筛选
      </button>
      <div class="case-design-strip" role="group" aria-label="按 10 套风格筛选">
        <button
          v-for="d in DESIGN_FILTERS"
          :key="d.id"
          type="button"
          :aria-label="d.id === '全部' ? d.label : `${d.label} ${d.id}`"
          :aria-pressed="designFilter === d.id"
          @click="designFilter = d.id"
        >
          {{ d.label }}
        </button>
      </div>
    </div>
    <div class="case-library-grid">
      <article v-for="item in results" :key="item.id">
        <div class="case-library-thumbnail" inert aria-hidden="true">
          <UiDesignCase :case-id="item.id" preview />
        </div>
        <div class="case-library-card-body">
          <div class="case-card-meta">
            <span>{{ item.brand }} · {{ DESIGN_LABELS[item.theme.design ?? "base"] }}</span
            ><span>{{ item.category }}</span>
          </div>
          <h2>{{ item.name }}</h2>
          <p>{{ item.description }}</p>
          <div class="case-card-bottom">
            <span>{{ item.action }}</span
            ><a
              :href="caseHref(item.id)"
              :data-open="item.id"
              :aria-label="'体验案例 · ' + item.name"
              @click="rememberPosition"
              >体验案例 <ArrowUpRight :size="16"
            /></a>
          </div>
        </div>
      </article>
    </div>
    <div v-if="!results.length" class="case-library-empty">
      <h2>没有匹配的案例</h2>
      <div v-if="caseRescueSuggestions.length" class="zero-rescue-row" style="margin-bottom: 12px">
        <UiButton
          v-for="cand in caseRescueSuggestions"
          :key="cand.id"
          size="sm"
          variant="secondary"
          @click="query = cand.name"
        >
          试试 {{ cand.name }}
        </UiButton>
      </div>
      <UiButton @click="reset">显示全部案例</UiButton>
    </div>
  </section>
</template>
<style scoped>
.case-library-detail,
.case-library-gallery,
.case-library-notes pre {
  min-width: 0;
  max-width: 100%;
}
.case-control-select select {
  background: var(--ui-surface);
  color: var(--ui-text);
  border-color: var(--ui-border);
}
@media (max-width: 600px) {
  .case-detail-toolbar,
  .case-live-controls,
  .case-control-select {
    min-width: 0;
    max-width: 100%;
  }
  .case-control-select {
    flex: 1 1 auto;
  }
  .case-control-select select {
    max-width: 100%;
  }
}
</style>
