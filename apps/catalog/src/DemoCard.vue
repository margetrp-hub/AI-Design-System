<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, type Ref } from "vue";
import { UiButton, UiCopyButton, useToast, type DesignStyle } from "@ai-design-system/ui";
import { Check, FileText, Link2 } from "@lucide/vue";
import {
  buildComponentAiMarkdown,
  copyClipboardText,
  getLlmsTxtHref,
  setWorkshopFramework,
  toReactSnippet,
  workshopFramework,
} from "./workshop-context";

const props = defineProps<{
  title: string;
  names: string;
  code: string;
  reactCode?: string;
  layer?: string;
  recommendedDesigns?: DesignStyle[];
}>();

const source = ref(false);
const linkCopied = ref(false);
const mdCopied = ref(false);
let linkTimer: ReturnType<typeof setTimeout> | undefined;
let mdTimer: ReturnType<typeof setTimeout> | undefined;
const toast = useToast();
const llmsHref = getLlmsTxtHref();
const activeView = inject<Ref<string> | undefined>("activeCatalogView", undefined);
const activeDesign = inject<Ref<DesignStyle> | undefined>("activeVisualLanguage", undefined);
const applyDesign = inject<((design: DesignStyle) => void) | undefined>("applyVisualLanguage", undefined);
const openComponentPage = inject<((name: string) => void) | undefined>("openComponentPage", undefined);

const primaryComponentName = computed(
  () => props.names.split(/[·,\s]+/).find((n) => n.startsWith("Ui")) || "",
);

onBeforeUnmount(() => {
  clearTimeout(linkTimer);
  clearTimeout(mdTimer);
});

const displayedCode = computed(() => {
  if (workshopFramework.value === "react") {
    return props.reactCode || toReactSnippet(props.code, props.names);
  }
  return props.code;
});

const aiMarkdownSpec = computed(() =>
  buildComponentAiMarkdown({
    title: props.title,
    names: props.names,
    framework: workshopFramework.value,
    code: props.code,
    reactCode: props.reactCode,
    layer: props.layer,
  }),
);

async function copyAiMarkdown() {
  const firstComp = props.names.split(/[·,\s]+/).find(Boolean) || props.title;
  const fwLabel = workshopFramework.value === "vue" ? "Vue 3" : "React";
  mdCopied.value = true;
  clearTimeout(mdTimer);
  mdTimer = setTimeout(() => {
    mdCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(aiMarkdownSpec.value);
  if (ok) {
    toast.notify({
      title: "已复制 AI Markdown",
      description: `${firstComp} · ${fwLabel}`,
      tone: "success",
      duration: 2000,
    });
  } else {
    mdCopied.value = false;
    clearTimeout(mdTimer);
    toast.notify({ title: "复制失败", tone: "warning" });
  }
}

async function copyCardLink() {
  const firstComp = props.names.split(/[·,\s]+/).find(Boolean);
  const currentView = activeView?.value || location.hash.slice(1).split(/[/?]/)[0] || "forms";
  const hash = firstComp ? `#${currentView}?demo=${encodeURIComponent(firstComp)}` : `#${currentView}`;
  const url = `${location.origin}${location.pathname}${hash}`;
  history.replaceState(history.state, "", hash);
  linkCopied.value = true;
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => {
    linkCopied.value = false;
  }, 1600);
  const ok = await copyClipboardText(url);
  if (ok) {
    toast.notify({
      title: "已复制链接",
      description: firstComp || props.title,
      tone: "success",
      duration: 2000,
    });
  } else {
    linkCopied.value = false;
    clearTimeout(linkTimer);
    toast.notify({ title: "复制失败", tone: "warning" });
  }
}

const DESIGN_SHORT_LABELS: Record<DesignStyle, string> = {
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
</script>
<template>
  <article class="demo-card" :data-demo-names="names">
    <header class="demo-card-heading">
      <div>
        <h2>{{ title }}</h2>
        <p>{{ names }}</p>
      </div>
      <div class="demo-card-actions">
        <div
          v-if="recommendedDesigns?.length && applyDesign"
          class="demo-design-chips"
          role="group"
          aria-label="切换推荐风格"
        >
          <button
            v-for="design in recommendedDesigns"
            :key="design"
            type="button"
            class="demo-design-chip"
            :data-active="activeDesign === design ? 'true' : undefined"
            @click="applyDesign(design)"
          >
            {{ DESIGN_SHORT_LABELS[design] || design }}
          </button>
        </div>
        <a
          v-if="primaryComponentName && openComponentPage"
          :href="`#component/${encodeURIComponent(primaryComponentName)}`"
          class="demo-open-page-link"
          :title="`打开 ${primaryComponentName} 独立组件页`"
          @click.exact.prevent="openComponentPage(primaryComponentName)"
        >
          独立页 ↗
        </a>
        <UiButton
          size="sm"
          variant="ghost"
          class="demo-ai-md-btn"
          :data-copied="mdCopied ? 'true' : undefined"
          :aria-label="'复制 AI Markdown：' + title"
          :title="mdCopied ? '已复制 AI Markdown' : '复制 AI Markdown'"
          @click="copyAiMarkdown"
        >
          <Check v-if="mdCopied" :size="13" aria-hidden="true" />
          <FileText v-else :size="13" aria-hidden="true" />
          <span class="demo-ai-md-label">{{ mdCopied ? "已复制" : "AI MD" }}</span>
        </UiButton>
        <UiButton
          size="sm"
          variant="ghost"
          class="demo-link-btn"
          :aria-label="'复制直达链接：' + title"
          :title="linkCopied ? '已复制' : '复制链接'"
          @click="copyCardLink"
        >
          <Check v-if="linkCopied" :size="14" />
          <Link2 v-else :size="14" />
        </UiButton>
        <UiButton
          size="sm"
          variant="ghost"
          class="demo-code-toggle-btn"
          :aria-label="(source ? '查看预览：' : '查看代码：') + title"
          :aria-pressed="source"
          @click="source = !source"
          >{{ source ? "预览" : "代码" }}</UiButton
        >
      </div>
    </header>
    <div v-if="source" class="demo-source">
      <div class="demo-source-toolbar">
        <div class="demo-fw-pills" role="group" aria-label="切换代码框架">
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
        <div class="ui-actions">
          <a
            class="demo-llms-link"
            :href="llmsHref"
            target="_blank"
            rel="noopener"
            >llms.txt ↗</a
          >
          <UiCopyButton :text="aiMarkdownSpec" label="复制 AI Markdown" />
          <UiCopyButton :text="displayedCode" label="复制代码" />
        </div>
      </div>
      <pre class="code-block"><code>{{ displayedCode }}</code></pre>
    </div>
    <div v-else class="demo-card-body"><slot /></div>
  </article>
</template>
