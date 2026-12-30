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
  DEFAULT_BUNDLES,
  DEFAULT_DECORATIONS,
  type AppearanceBundleOption,
  type DesignStyle,
  type FontFamily,
  type Palette,
  type Theme,
} from "@ai-design-system/ui";
import DemoCard from "../DemoCard.vue";
import {
  pushWorkshopUndo,
  setWorkshopFramework,
  workshopFramework,
} from "../workshop-context";

const emit = defineEmits<{ applyTheme: [theme: Partial<Theme> & { fontSize?: number }] }>();

const mode = ref<"light" | "dark">("light");
const design = ref<DesignStyle>("ios");
const palette = ref<string>("ios");
const decoration = ref<string>("none");
const font = ref<string>("geist");
const density = ref<"comfortable" | "compact">("comfortable");
const fontSize = ref<number>(16);
const popoverOpen = ref(false);
const sampleNote = ref("对比草稿保留");
const sampleToggle = ref(true);

const codeTab = computed({
  get: () => workshopFramework.value,
  set: (val: "vue" | "react") => setWorkshopFramework(val),
});

const bundles = DEFAULT_BUNDLES;

const mappedPalette = computed<Palette>(() => palette.value as Palette);
const mappedFont = computed<FontFamily>(() =>
  font.value === "editorial"
    ? "fraunces"
    : font.value === "mono"
      ? "plex-mono"
      : (font.value as FontFamily),
);
const mappedScale = computed(() =>
  Number((fontSize.value / 16).toFixed(4)),
);

function selectBundle(bundle: AppearanceBundleOption) {
  mode.value = bundle.mode;
  design.value = bundle.design as DesignStyle;
  palette.value = bundle.palette;
  if (bundle.decoration) decoration.value = bundle.decoration;
  if (
    bundle.headingFont === "noto-serif" ||
    bundle.headingFont === "fraunces" ||
    bundle.headingFont === "wenkai" ||
    bundle.font === "noto-serif"
  ) {
    font.value = "noto-serif";
  } else if (bundle.font === "plex-mono" || bundle.headingFont === "plex-mono") {
    font.value = "plex-mono";
  } else {
    font.value = "geist";
  }
}

function resetAppearance() {
  const prev = {
    m: mode.value,
    d: design.value,
    p: palette.value,
    dec: decoration.value,
    f: font.value,
    den: density.value,
    fs: fontSize.value,
  };
  mode.value = "light";
  design.value = "ios";
  palette.value = "ios";
  decoration.value = "none";
  font.value = "geist";
  density.value = "comfortable";
  fontSize.value = 16;
  pushWorkshopUndo({
    title: "已重置局部外观",
    rollback: () => {
      mode.value = prev.m;
      design.value = prev.d;
      palette.value = prev.p;
      decoration.value = prev.dec;
      font.value = prev.f;
      density.value = prev.den;
      fontSize.value = prev.fs;
    },
  });
}

function syncToWorkshop() {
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

const vueCode = computed(
  () => `<script setup lang="ts">
import { ref } from 'vue'
import { UiAppearancePicker, UiTheme } from '@ai-design-system/ui/core'

const mode = ref<'light' | 'dark'>('${mode.value}')
const design = ref('${design.value}')
const palette = ref('${palette.value}')
const fontSize = ref(${fontSize.value})
<\/script>

<template>
  <UiTheme :mode="mode" :design="design" :palette="palette">
    <UiAppearancePicker
      v-model:mode="mode"
      v-model:design="design"
      v-model:palette="palette"
      v-model:font-size="fontSize"
      show-sidebar-controls
      show-ambient-control
      show-reset
    />
  </UiTheme>
</template>`,
);

const reactCode = computed(
  () => `import { useState } from 'react'
import { UiAppearancePicker, UiTheme } from '@ai-design-system/react/core'

export function AppearanceControl() {
  const [mode, setMode] = useState<'light' | 'dark'>('${mode.value}')
  const [design, setDesign] = useState('${design.value}')
  const [palette, setPalette] = useState('${palette.value}')

  return (
    <UiTheme theme={{ mode, design, palette }}>
      <UiAppearancePicker
        mode={mode}
        onModeChange={setMode}
        design={design}
        onDesignChange={setDesign}
        palette={palette}
        onPaletteChange={setPalette}
        showSidebarControls
        showAmbientControl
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
      title="外观选择器与亮暗对照"
      names="UiAppearancePicker"
      :code="vueCode"
      :react-code="reactCode"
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
                v-model:decoration="decoration"
                v-model:font="font"
                v-model:font-size="fontSize"
                v-model:density="density"
                :bundles="bundles"
                :decorations="DEFAULT_DECORATIONS"
                show-sidebar-controls
                show-ambient-control
                align="start"
                label="顶栏外观弹层示例"
                show-reset
                @select-bundle="selectBundle"
                @reset="resetAppearance"
              />
              <span class="muted small">弹层态</span>
            </div>
            <UiButton size="sm" variant="primary" @click="syncToWorkshop">
              同步到全站
            </UiButton>
          </div>
          <UiTabs
            v-model="codeTab"
            label="示例代码框架"
            variant="segment"
            :items="[
              { value: 'vue', label: 'Vue' },
              { value: 'react', label: 'React' },
            ]"
          />

          <UiAppearancePicker
            inline
            v-model:mode="mode"
            v-model:design="design"
            v-model:palette="palette"
            v-model:decoration="decoration"
            v-model:font="font"
            v-model:font-size="fontSize"
            v-model:density="density"
            :bundles="bundles"
            :decorations="DEFAULT_DECORATIONS"
            show-sidebar-controls
            show-ambient-control
            show-reset
            @select-bundle="selectBundle"
            @reset="resetAppearance"
          />
        </div>

        <div class="appearance-compare-stack" aria-label="亮暗双主题实时对比">
          <div class="appearance-compare-head">
            <strong>Light / Dark 并排对照</strong>
            <UiBadge tone="accent">{{ density === "compact" ? "紧凑" : "舒适" }} · {{ fontSize }}px</UiBadge>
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
              <UiPanel :title="sideMode === 'light' ? 'Light' : 'Dark'">
                <div class="form-stack">
                  <div class="ui-actions">
                    <UiButton size="sm" variant="primary">主操作</UiButton>
                    <UiButton size="sm" variant="secondary">次操作</UiButton>
                    <UiBadge tone="success">已对齐</UiBadge>
                  </div>
                  <UiInput v-model="sampleNote" label="对比输入" />
                  <UiSwitch v-model="sampleToggle" label="状态对比" />
                  <UiProgress label="进度对比" :value="76" color="blue" />
                  <UiAlert title="语义状态独立" tone="info" />
                </div>
              </UiPanel>
            </UiTheme>
          </div>
        </div>
      </div>
    </DemoCard>
  </div>
</template>
