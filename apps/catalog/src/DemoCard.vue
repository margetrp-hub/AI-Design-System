<script setup lang="ts">
import { inject, ref, type Ref } from "vue";
import { UiButton, UiCopyButton, type DesignStyle } from "@ai-design-system/ui";

defineProps<{
  title: string;
  names: string;
  code: string;
  recommendedDesigns?: DesignStyle[];
}>();

const source = ref(false);
const activeDesign = inject<Ref<DesignStyle> | undefined>("activeVisualLanguage", undefined);
const applyDesign = inject<((design: DesignStyle) => void) | undefined>("applyVisualLanguage", undefined);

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
