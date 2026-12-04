<script setup lang="ts">
import { computed, ref } from "vue";
import {
  UiAppearancePicker,
  UiAlert,
  UiBadge,
  UiButton,
  UiInput,
  UiPanel,
  UiProgress,
  UiSwitch,
  UiTabs,
  UiTheme,
  type AppearanceBundleOption,
  type DesignStyle,
  type FontFamily,
  type Palette,
  type Theme,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";

const emit = defineEmits<{ applyTheme: [theme: Partial<Theme> & { fontSize?: number }] }>();

const mode = ref<"light" | "dark">("light");
const design = ref<DesignStyle>("glass");
const palette = ref<string>("cobalt");
const font = ref<string>("geist");
const density = ref<"comfortable" | "compact">("comfortable");
const fontSize = ref<number>(16);
const popoverOpen = ref(false);
const codeTab = ref<"vue" | "react">("vue");
const sampleNote = ref("主题对比草稿保留");
const sampleToggle = ref(true);

const bundles: AppearanceBundleOption[] = [
  {
    id: "base-default",
    label: "静序 · 默认",
    description: "实体工作面与克制边界",
    design: "base",
    palette: "neutral-black",
    mode: "light",
    swatches: ["#f7f8fa", "#282828"],
  },
  {
    id: "glass-cobalt",
    label: "流璃 · 钴蓝",
    description: "通透边缘折射配钴蓝行动色",
    design: "glass",
    palette: "cobalt",
    mode: "light",
    swatches: ["#eef4fc", "#355ae8"],
  },
  {
    id: "geist-dark",
    label: "墨界 · 深空",
    description: "高对比精密开发者暗色网格",
    design: "geist",
    palette: "neutral-black",
    mode: "dark",
    swatches: ["#0d1118", "#f8fafc"],
  },
  {
    id: "astryx-jade",
    label: "素构 · 青绿",
    description: "灰色内嵌底面与圆润胶囊操作",
    design: "astryx",
    palette: "jade",
    mode: "light",
    swatches: ["#f4f5f6", "#35765d"],
  },
  {
    id: "carbon-black-gold",
    label: "格构 · 黑金",
    description: "方角分区与仪器等宽读数",
    design: "carbon",
    palette: "black-gold",
    mode: "dark",
    swatches: ["#141413", "#d4af37"],
  },
  {
    id: "atelier-iris",
    label: "织光 · 鸢尾",
    description: "大标题轻盈彩域展示",
    design: "atelier",
    palette: "iris",
    mode: "light",
    swatches: ["#f7f5ff", "#675bb2"],
  },
];

const mappedPalette = computed<Palette>(() =>
  palette.value === "glacier" ? "cobalt" : (palette.value as Palette),
);
const mappedFont = computed<FontFamily>(() =>
  font.value === "editorial"
    ? "fraunces"
    : font.value === "mono"
      ? "plex-mono"
      : (font.value as FontFamily),
);
const mappedScale = computed(() =>
  Number(Math.min(1.2, Math.max(1, fontSize.value / 16)).toFixed(2)),
);

function selectBundle(bundle: AppearanceBundleOption) {
  mode.value = bundle.mode;
  design.value = bundle.design as DesignStyle;
  palette.value = bundle.palette;
}

function resetAppearance() {
  mode.value = "light";
  design.value = "glass";
  palette.value = "cobalt";
  font.value = "geist";
  density.value = "comfortable";
  fontSize.value = 16;
}

function syncToWorkshop() {
  emitThemePatch();
}

function emitThemePatch() {
  emit("applyTheme", {
    mode: mode.value,
    design: design.value,
    palette: mappedPalette.value,
    font: mappedFont.value,
    density: density.value,
    scale: mappedScale.value,
    fontSize: fontSize.value,
  });
}

const demoCode = computed(() =>
  codeTab.value === "vue"
    ? `<script setup lang="ts">
import { ref } from 'vue'
import { UiAppearancePicker, UiTheme } from '@ai-design-system/ui/core'

const mode = ref<'light' | 'dark'>('${mode.value}')
const design = ref('${design.value}')
const palette = ref('${palette.value}')
const font = ref('${font.value}')
const fontSize = ref(${fontSize.value})
const density = ref<'comfortable' | 'compact'>('${density.value}')
<\/script>

<template>
  <UiTheme :mode="mode" :design="design" :palette="palette">
    <UiAppearancePicker
      v-model:mode="mode"
      v-model:design="design"
      v-model:palette="palette"
      v-model:font="font"
      v-model:font-size="fontSize"
      v-model:density="density"
      :bundles="bundles"
      show-reset
    />
  </UiTheme>
</template>`
    : `import { useState } from 'react'
import { UiAppearancePicker, UiTheme } from '@ai-design-system/react/core'

export function AppearanceControl() {
  const [mode, setMode] = useState<'light' | 'dark'>('${mode.value}')
  const [design, setDesign] = useState('${design.value}')
  const [palette, setPalette] = useState('${palette.value}')
  const [fontSize, setFontSize] = useState(${fontSize.value})

  return (
    <UiTheme theme={{ mode, design, palette }}>
      <UiAppearancePicker
        mode={mode}
        onModeChange={setMode}
        design={design}
        onDesignChange={setDesign}
        palette={palette}
        onPaletteChange={setPalette}
        fontSize={fontSize}
        onFontSizeChange={setFontSize}
        showReset
      />
    </UiTheme>
  )
}`,
);
</script>

<template>
  <div class="appearance-examples">
    <DemoCard
      title="v1.6.1 可视化主题卡片与字号滑动选择器"
      names="UiAppearancePicker"
      :code="demoCode"
    >
      <div class="appearance-demo-grid">
        <div class="appearance-picker-stage">
          <div class="appearance-toolbar-row">
            <div class="ui-actions" style="flex-wrap: nowrap">
              <UiAppearancePicker
                v-model:open="popoverOpen"
                v-model:mode="mode"
                v-model:design="design"
                v-model:palette="palette"
                v-model:font="font"
                v-model:font-size="fontSize"
                v-model:density="density"
                :bundles="bundles"
                align="start"
                label="顶栏外观弹层示例"
                show-reset
                @select-bundle="selectBundle"
                @reset="resetAppearance"
              />
              <span class="muted small">点左侧图标体验顶栏弹层</span>
            </div>
            <UiButton size="sm" variant="primary" @click="syncToWorkshop">
              同步到全站工坊
            </UiButton>
          </div>
          <UiTabs
            v-model="codeTab"
            label="示例代码框架"
            variant="segment"
            :items="[
              { value: 'vue', label: 'Vue 示例' },
              { value: 'react', label: 'React 示例' },
            ]"
          />

          <UiAppearancePicker
            inline
            v-model:mode="mode"
            v-model:design="design"
            v-model:palette="palette"
            v-model:font="font"
            v-model:font-size="fontSize"
            v-model:density="density"
            :bundles="bundles"
            show-reset
            @select-bundle="selectBundle"
            @reset="resetAppearance"
          />
        </div>

        <div class="appearance-compare-stack" aria-label="亮暗双主题实时对比">
          <div class="appearance-compare-head">
            <div>
              <strong>亮暗双主题并排对比</strong>
              <p class="muted small">
                左侧固定浅色、右侧固定深色；共同继承当前视觉语言（{{ design }}）、配色（{{ mappedPalette }}）与 {{ fontSize }}px 字号基准。
              </p>
            </div>
            <UiBadge tone="accent">{{ density === "compact" ? "紧凑密度" : "舒适密度" }}</UiBadge>
          </div>
          <div class="appearance-compare-grid">
            <UiTheme
              v-for="sideMode in (['light', 'dark'] as const)"
              :key="sideMode"
              :mode="sideMode"
              :design="design"
              :palette="mappedPalette"
              :font="mappedFont"
              :density="density"
              :scale="mappedScale"
              class="appearance-compare-pane"
            >
              <UiPanel
                :title="sideMode === 'light' ? '浅色工作面 · Light' : '深色工作面 · Dark'"
                description="检查边框、正文对比度与选中高亮。"
              >
                <div class="form-stack">
                  <div class="ui-actions">
                    <UiButton size="sm" variant="primary">主操作</UiButton>
                    <UiButton size="sm" variant="secondary">次操作</UiButton>
                    <UiBadge tone="success">已对齐</UiBadge>
                  </div>
                  <UiInput v-model="sampleNote" label="对比输入边界" />
                  <UiSwitch v-model="sampleToggle" label="状态切换保留对比" />
                  <UiProgress label="进度条对比" :value="76" color="blue" />
                  <UiAlert
                    title="语义状态不随主题漂移"
                    tone="warning"
                  />
                </div>
              </UiPanel>
            </UiTheme>
          </div>
        </div>
      </div>
    </DemoCard>
  </div>
</template>
