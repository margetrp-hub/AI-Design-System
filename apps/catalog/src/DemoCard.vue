<script setup lang="ts">
import { inject, onBeforeUnmount, ref, type Ref } from "vue";
import { UiButton, UiCopyButton, useToast, type DesignStyle } from "@ai-design-system/ui";
import { Check, Link2 } from "@lucide/vue";

const props = defineProps<{
  title: string;
  names: string;
  code: string;
  recommendedDesigns?: DesignStyle[];
}>();

const source = ref(false);
const linkCopied = ref(false);
let linkTimer: ReturnType<typeof setTimeout> | undefined;
const toast = useToast();
const activeView = inject<Ref<string> | undefined>("activeCatalogView", undefined);
const activeDesign = inject<Ref<DesignStyle> | undefined>("activeVisualLanguage", undefined);
const applyDesign = inject<((design: DesignStyle) => void) | undefined>("applyVisualLanguage", undefined);

onBeforeUnmount(() => clearTimeout(linkTimer));

async function copyCardLink() {
  const firstComp = props.names.split(/[·,\s]+/).find(Boolean);
  const currentView = activeView?.value || location.hash.slice(1).split(/[/?]/)[0] || "forms";
  const hash = firstComp ? `#${currentView}?demo=${encodeURIComponent(firstComp)}` : `#${currentView}`;
  const url = `${location.origin}${location.pathname}${hash}`;
  history.replaceState(history.state, "", hash);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    linkCopied.value = true;
    clearTimeout(linkTimer);
    linkTimer = setTimeout(() => {
      linkCopied.value = false;
    }, 1600);
    toast.notify({
      title: "已复制直达链接",
      description: firstComp || props.title,
      tone: "success",
      duration: 2200,
    });
  } catch {
    toast.notify({ title: "链接复制失败", tone: "warning" });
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
          aria-label="适配风格快速预览"
        >
          <span class="demo-design-prefix">适配风格</span>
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
        <UiButton
          size="sm"
          variant="ghost"
          class="demo-link-btn"
          :aria-label="'复制直达链接：' + title"
          :title="linkCopied ? '已复制直达链接' : '复制此卡片直达链接'"
          @click="copyCardLink"
        >
          <Check v-if="linkCopied" :size="14" />
          <Link2 v-else :size="14" />
        </UiButton>
        <UiButton
          size="sm"
          variant="ghost"
          :aria-label="(source ? '查看预览：' : '查看代码：') + title"
          :aria-pressed="source"
          @click="source = !source"
          >{{ source ? "预览" : "代码" }}</UiButton
        >
      </div>
    </header>
    <div v-if="source" class="demo-source">
      <pre class="code-block"><code>{{code}}</code></pre>
      <UiCopyButton :text="code" label="复制代码" />
    </div>
    <div v-else class="demo-card-body"><slot /></div>
  </article>
</template>
