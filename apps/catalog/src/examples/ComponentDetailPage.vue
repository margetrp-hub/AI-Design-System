<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, watch } from "vue";
import {
  UiBadge,
  UiButton,
  UiCopyButton,
  UiEmptyState,
  UiSkeleton,
  UiTable,
} from "@ai-design-system/ui";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Eye,
  FileText,
  Link2,
  Monitor,
  Smartphone,
  SlidersHorizontal,
} from "@lucide/vue";
import { prefetchCatalogIndex } from "../GlobalCommandPalette.vue";
import type { CatalogIndexItem } from "./CatalogSearchPanel.vue";
import { resolveComponentRoute } from "./component-routes";
import ComponentThumbnail from "./ComponentThumbnail.vue";
import {
  buildComponentAiMarkdown,
  copyClipboardText,
  getLlmsTxtHref,
  notifyWorkshopToast,
  setWorkshopFramework,
  workshopFramework,
} from "../workshop-context";

const CatalogComponentPreview = defineAsyncComponent(
  () => import("./CatalogComponentPreview.vue"),
);

const props = defineProps<{
  componentName: string;
}>();

const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
}>();

const DOMAIN_LABELS: Record<string, string> = {
  primitives: "基础原语",
  forms: "表单输入",
  navigation: "导航选择",
  overlay: "浮层弹窗",
  overlays: "浮层弹窗",
  data: "数据与图表",
  kinetic: "灵动卡片与图表",
  layout: "页面骨架",
  shell: "桌面壳与工作台",
  marketing: "官网营销",
  ai: "AI & Agent",
  effects: "特效背景",
  motion: "动效与微交互",
  studio: "栖间空间",
  workbench: "工作台协作",
  maas: "MaaS 网关",
  platform: "数据平台",
  governance: "权限安全",
  billing: "计费对账",
  ops: "监控与发布",
  advanced: "高级输入",
  media: "媒体收件箱",
};

const allItems = ref<CatalogIndexItem[]>([]);
const loading = ref(true);
const activeTab = ref<"preview" | "code" | "api">("preview");
const narrowStage = ref(false);
const mdCopied = ref(false);
const linkCopied = ref(false);
let mdTimer: ReturnType<typeof setTimeout> | undefined;
let linkTimer: ReturnType<typeof setTimeout> | undefined;

onMounted(async () => {
  loading.value = true;
  allItems.value = (await prefetchCatalogIndex()) as CatalogIndexItem[];
  loading.value = false;
});

watch(
  () => props.componentName,
  () => {
    activeTab.value = "preview";
    narrowStage.value = false;
    mdCopied.value = false;
    linkCopied.value = false;
  },
);

const vueEntry = computed(
  () =>
    allItems.value.find(
      (i) => i.name === props.componentName && i.framework === "vue",
    ) ?? null,
);

const reactEntry = computed(
  () =>
    allItems.value.find(
      (i) => i.name === props.componentName && i.framework === "react",
    ) ?? null,
);

const effectiveFramework = computed<"vue" | "react">(() => {
  if (workshopFramework.value === "react" && reactEntry.value) return "react";
  if (workshopFramework.value === "vue" && vueEntry.value) return "vue";
  return vueEntry.value ? "vue" : "react";
});

const activeEntry = computed<CatalogIndexItem | null>(() => {
  if (effectiveFramework.value === "react") {
    return reactEntry.value ?? vueEntry.value;
  }
  return vueEntry.value ?? reactEntry.value;
});

const routeInfo = computed(() => {
  if (!activeEntry.value) {
    return { view: "overview", groupLabel: "总览与精选", hasDedicatedDemo: false };
  }
  return resolveComponentRoute(
    activeEntry.value.name,
    activeEntry.value.domain,
    activeEntry.value.layer,
  );
});

const domainLabel = computed(() => {
  const d = activeEntry.value?.domain || "";
  return DOMAIN_LABELS[d] || d || routeInfo.value.groupLabel;
});

// Unique components in the same domain for Prev / Next & Related grid
const uniqueDomainSiblings = computed<CatalogIndexItem[]>(() => {
  const cur = activeEntry.value;
  if (!cur) return [];
  const seen = new Set<string>();
  const list: CatalogIndexItem[] = [];
  for (const item of allItems.value) {
    if (item.framework !== "vue") continue;
    if (item.domain !== cur.domain) continue;
    if (seen.has(item.name)) continue;
    seen.add(item.name);
    list.push(item);
  }
  return list;
});

const siblingIndex = computed(() =>
  uniqueDomainSiblings.value.findIndex((i) => i.name === props.componentName),
);

const prevComponent = computed(() =>
  siblingIndex.value > 0
    ? uniqueDomainSiblings.value[siblingIndex.value - 1]
    : null,
);

const nextComponent = computed(() =>
  siblingIndex.value >= 0 && siblingIndex.value < uniqueDomainSiblings.value.length - 1
    ? uniqueDomainSiblings.value[siblingIndex.value + 1]
    : null,
);

const relatedComponents = computed(() =>
  uniqueDomainSiblings.value
    .filter((i) => i.name !== props.componentName)
    .slice(0, 6),
);

const cssLayerFile = computed(() => {
  const layer = activeEntry.value?.layer || "core";
  if (layer === "ai") return "ai.css";
  if (layer === "effects") return "effects.css";
  if (layer === "studio") return "studio.css";
  return "core.css";
});

const importSnippet = computed(() => {
  const item = activeEntry.value;
  if (!item) return "";
  const pkgPrefix =
    effectiveFramework.value === "vue"
      ? "@ai-design-system/ui"
      : "@ai-design-system/react";
  return [
    `import { ${item.name} } from '${item.importPath}'`,
    `import '${pkgPrefix}/tokens.css'`,
    `import '${pkgPrefix}/${cssLayerFile.value}'`,
    `import '${pkgPrefix}/languages.css'`,
    `// 若使用 Tailwind CSS v4，推荐改用层叠入口：`,
    `// import '@ai-design-system/styles/layered.css'`,
  ].join("\n");
});

const usageSnippet = computed(() => {
  const item = activeEntry.value;
  if (!item) return "";
  const sampleProps = item.props.slice(0, 3);
  if (effectiveFramework.value === "react") {
    const attrs = sampleProps.length
      ? " " + sampleProps.map((p) => `${p}={/* ... */}`).join(" ")
      : "";
    return [
      `import { ${item.name} } from '${item.importPath}';`,
      ``,
      `export function Example() {`,
      `  return <${item.name}${attrs} />;`,
      `}`,
    ].join("\n");
  }
  const attrs = sampleProps.length
    ? " " + sampleProps.map((p) => `:${p}="..."`).join(" ")
    : "";
  return [
    "<" + 'script setup lang="ts">',
    `import { ${item.name} } from '${item.importPath}'`,
    "<" + "/script>",
    "",
    "<" + "template>",
    `  <${item.name}${attrs} />`,
    "<" + "/template>",
  ].join("\n");
});

const cliSnippet = computed(() => {
  const item = activeEntry.value;
  if (!item) return "";
  return `npm run ui -- show --framework ${effectiveFramework.value} ${item.name} --markdown`;
});

const aiMarkdownSpec = computed(() => {
  const item = activeEntry.value;
  if (!item) return "";
  return buildComponentAiMarkdown({
    title: item.name,
    names: item.name,
    framework: effectiveFramework.value,
    layer: item.layer,
    importPath: item.importPath,
    purpose: item.purpose,
    props: item.props,
    events: item.events,
    code: effectiveFramework.value === "vue" ? usageSnippet.value : undefined,
    reactCode: effectiveFramework.value === "react" ? usageSnippet.value : undefined,
  });
});

const llmsHref = getLlmsTxtHref();

async function copyAiMarkdown() {
  if (!activeEntry.value) return;
  mdCopied.value = true;
  clearTimeout(mdTimer);
  mdTimer = setTimeout(() => {
    mdCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(aiMarkdownSpec.value);
  notifyWorkshopToast({
    title: ok ? "已复制 AI Markdown" : "复制失败",
    description: ok
      ? `${activeEntry.value.name} · ${effectiveFramework.value === "vue" ? "Vue 3" : "React"}`
      : undefined,
    tone: ok ? "success" : "warning",
  });
}

async function copyDirectLink() {
  const url = `${location.origin}${location.pathname}#component/${encodeURIComponent(props.componentName)}`;
  linkCopied.value = true;
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => {
    linkCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(url);
  notifyWorkshopToast({
    title: ok ? "已复制组件直达链接" : "复制失败",
    description: ok ? props.componentName : undefined,
    tone: ok ? "success" : "warning",
  });
}

function openComponent(name: string) {
  emit("navigate", { view: "component", component: name, page: true });
}
</script>

<template>
  <article class="comp-detail-page" :aria-label="`${componentName} 组件独立页`">
    <nav class="comp-detail-topbar" aria-label="组件页返回与相邻导航">
      <div class="comp-detail-back-group">
        <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overview')">
          <ArrowLeft :size="14" /> 返回首页
        </UiButton>
        <UiButton
          v-if="routeInfo.view !== 'overview'"
          size="sm"
          variant="ghost"
          @click="emit('navigate', routeInfo.view)"
        >
          {{ routeInfo.groupLabel }} <ArrowUpRight :size="13" />
        </UiButton>
      </div>
      <div v-if="prevComponent || nextComponent" class="comp-detail-pager">
        <UiButton
          v-if="prevComponent"
          size="sm"
          variant="ghost"
          @click="openComponent(prevComponent.name)"
        >
          <ArrowLeft :size="13" /> {{ prevComponent.name }}
        </UiButton>
        <UiButton
          v-if="nextComponent"
          size="sm"
          variant="ghost"
          @click="openComponent(nextComponent.name)"
        >
          {{ nextComponent.name }} <ArrowRight :size="13" />
        </UiButton>
      </div>
    </nav>

    <div v-if="loading" class="comp-detail-loading">
      <UiSkeleton :lines="5" />
    </div>

    <UiEmptyState
      v-else-if="!activeEntry"
      illustration="search"
      :title="`未找到组件：${componentName}`"
      description="该组件名称不在当前注册表中，可返回首页浏览全部 304 个组件。"
    >
      <UiButton variant="primary" @click="emit('navigate', 'overview')">
        返回组件首页
      </UiButton>
    </UiEmptyState>

    <template v-else>
      <header class="comp-detail-header">
        <div class="comp-detail-title-col">
          <div class="comp-detail-badges">
            <UiBadge tone="neutral">{{ domainLabel }}</UiBadge>
            <UiBadge tone="info">{{ activeEntry.layer }}</UiBadge>
            <UiBadge v-if="vueEntry" tone="success">Vue 3</UiBadge>
            <UiBadge v-if="reactEntry" tone="accent">React 19</UiBadge>
          </div>
          <h1>{{ activeEntry.name }}</h1>
          <p class="comp-detail-purpose">{{ activeEntry.purpose }}</p>
        </div>
        <div class="comp-detail-actions">
          <UiButton
            size="sm"
            variant="primary"
            :aria-label="'复制 AI Markdown：' + activeEntry.name"
            @click="copyAiMarkdown"
          >
            <Check v-if="mdCopied" :size="14" />
            <FileText v-else :size="14" />
            {{ mdCopied ? "已复制" : "复制 AI Markdown" }}
          </UiButton>
          <UiCopyButton :text="importSnippet" label="复制导入" />
          <UiButton
            size="sm"
            variant="ghost"
            :aria-label="'复制直达链接：' + activeEntry.name"
            @click="copyDirectLink"
          >
            <Check v-if="linkCopied" :size="14" />
            <Link2 v-else :size="14" />
            {{ linkCopied ? "已复制" : "链接" }}
          </UiButton>
        </div>
      </header>

      <section class="comp-detail-stage" aria-label="交互预览与代码切换">
        <div class="comp-detail-stage-bar">
          <div class="comp-detail-tabs" role="tablist" aria-label="组件视图切换">
            <button
              type="button"
              role="tab"
              class="comp-detail-tab"
              :aria-selected="activeTab === 'preview'"
              :data-active="activeTab === 'preview' ? 'true' : undefined"
              @click="activeTab = 'preview'"
            >
              <Eye :size="14" /> 实时预览
            </button>
            <button
              type="button"
              role="tab"
              class="comp-detail-tab"
              :aria-selected="activeTab === 'code'"
              :data-active="activeTab === 'code' ? 'true' : undefined"
              @click="activeTab = 'code'"
            >
              <Code2 :size="14" /> 代码示例
            </button>
            <button
              type="button"
              role="tab"
              class="comp-detail-tab"
              :aria-selected="activeTab === 'api'"
              :data-active="activeTab === 'api' ? 'true' : undefined"
              @click="activeTab = 'api'"
            >
              <SlidersHorizontal :size="14" /> 接口 ({{ activeEntry.props.length }})
            </button>
          </div>

          <div class="comp-detail-stage-controls">
            <div v-if="activeTab === 'preview'" class="demo-fw-pills" role="group" aria-label="预览视口宽度">
              <button
                type="button"
                class="demo-fw-pill"
                :aria-pressed="!narrowStage"
                title="自适应桌面宽度"
                @click="narrowStage = false"
              >
                <Monitor :size="12" /> 自适应
              </button>
              <button
                type="button"
                class="demo-fw-pill"
                :aria-pressed="narrowStage"
                title="窄屏 390px"
                @click="narrowStage = true"
              >
                <Smartphone :size="12" /> 390px
              </button>
            </div>
            <div class="demo-fw-pills" role="group" aria-label="代码示例框架">
              <button
                type="button"
                class="demo-fw-pill"
                :disabled="!vueEntry"
                :aria-pressed="effectiveFramework === 'vue'"
                @click="setWorkshopFramework('vue')"
              >
                Vue 3
              </button>
              <button
                type="button"
                class="demo-fw-pill"
                :disabled="!reactEntry"
                :aria-pressed="effectiveFramework === 'react'"
                @click="setWorkshopFramework('react')"
              >
                React
              </button>
            </div>
            <a class="demo-llms-link" :href="llmsHref" target="_blank" rel="noopener">
              llms.txt ↗
            </a>
          </div>
        </div>

        <div v-if="activeTab === 'preview'" class="comp-detail-preview-canvas">
          <div class="comp-detail-preview-inner" :class="{ 'is-narrow': narrowStage }">
            <CatalogComponentPreview
              :item="activeEntry"
              hide-header
              @open-demo="emit('navigate', routeInfo.view)"
            />
          </div>
        </div>

        <div v-else-if="activeTab === 'code'" class="comp-detail-code-pane">
          <div class="comp-detail-code-block">
            <div class="comp-detail-code-head">
              <strong>最小使用示例 ({{ effectiveFramework === "vue" ? "Vue 3" : "React 19" }})</strong>
              <UiCopyButton :text="usageSnippet" label="复制示例" />
            </div>
            <pre class="code-block"><code>{{ usageSnippet }}</code></pre>
          </div>

          <div class="comp-detail-code-block">
            <div class="comp-detail-code-head">
              <strong>分层样式导入</strong>
              <UiCopyButton :text="importSnippet" label="复制导入" />
            </div>
            <pre class="code-block"><code>{{ importSnippet }}</code></pre>
          </div>

          <div class="comp-detail-code-block">
            <div class="comp-detail-code-head">
              <strong>CLI 查询完整契约</strong>
              <UiCopyButton :text="cliSnippet" label="复制 CLI" />
            </div>
            <pre class="code-block"><code>{{ cliSnippet }}</code></pre>
          </div>
        </div>

        <div v-else class="comp-detail-api-pane">
          <UiTable caption="组件接口与元信息">
            <template #head>
              <tr>
                <th scope="col">字段</th>
                <th scope="col">值</th>
              </tr>
            </template>
            <tr>
              <td><strong>导入路径</strong></td>
              <td><code>{{ activeEntry.importPath }}</code></td>
            </tr>
            <tr>
              <td><strong>源码位置</strong></td>
              <td><code>{{ activeEntry.source }}</code></td>
            </tr>
            <tr>
              <td><strong>双端支持</strong></td>
              <td>{{ vueEntry && reactEntry ? "Vue 3 + React 19 双端齐平" : vueEntry ? "Vue 3" : "React 19" }}</td>
            </tr>
            <tr>
              <td><strong>Props ({{ activeEntry.props.length }})</strong></td>
              <td>
                <div v-if="activeEntry.props.length" class="catalog-prop-tags">
                  <code v-for="prop in activeEntry.props" :key="prop">{{ prop }}</code>
                </div>
                <span v-else class="muted">无额外必填属性（支持默认插槽）</span>
              </td>
            </tr>
            <tr>
              <td><strong>事件 ({{ activeEntry.events.length }})</strong></td>
              <td>
                <div v-if="activeEntry.events.length" class="catalog-prop-tags">
                  <code v-for="ev in activeEntry.events" :key="ev">@{{ ev }}</code>
                </div>
                <span v-else class="muted">无自定义事件</span>
              </td>
            </tr>
          </UiTable>
        </div>
      </section>

      <section v-if="relatedComponents.length" class="comp-detail-related" aria-label="同分类相关组件">
        <div class="overview-section-head">
          <h2>同分类组件 · {{ domainLabel }}</h2>
          <UiButton size="sm" variant="ghost" @click="emit('navigate', 'overview')">
            全部组件首页 <ArrowUpRight :size="13" />
          </UiButton>
        </div>
        <div class="gallery-card-grid">
          <a
            v-for="rel in relatedComponents"
            :key="rel.name"
            :href="`#component/${encodeURIComponent(rel.name)}`"
            class="gallery-card"
            @click.exact.prevent="openComponent(rel.name)"
          >
            <ComponentThumbnail :name="rel.name" :domain="rel.domain" :layer="rel.layer" />
            <div class="gallery-card-body">
              <div class="gallery-card-head">
                <strong>{{ rel.name }}</strong>
                <span class="gallery-card-pill">{{ rel.layer }}</span>
              </div>
              <p>{{ rel.purpose }}</p>
            </div>
          </a>
        </div>
      </section>
    </template>
  </article>
</template>
