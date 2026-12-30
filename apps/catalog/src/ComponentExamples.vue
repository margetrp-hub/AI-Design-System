<script setup lang="ts">
import { defineAsyncComponent, ref, watch } from "vue";
import "@ai-design-system/styles/desktop-shell.css";
import "@ai-design-system/styles/effects.css";
import {
  UiDialog,
  UiInput,
  UiPopover,
  UiButton,
  UiAlert,
} from "@ai-design-system/ui";
import {
  demoDialogOpen,
  demoDraft,
  demoDraftSaved,
  demoDiscard,
  applyDemoDraft,
} from "./examples/demo-state";

const props = defineProps<{
  view: string;
  focusTarget?: { component: string; seq: number } | null;
}>();
const emit = defineEmits<{
  navigate: [target: string | { view: string; component?: string; page?: boolean }];
}>();
const formsTab = ref<"all" | "inputs" | "choices" | "advanced">("all");
const dataTab = ref<"all" | "table" | "focus">("all");
const blocksTab = ref<"settings" | "header" | "cta" | "bento" | "all">("settings");

function syncSubtabForComponent(name?: string) {
  if (!name) return;
  if (name === "UiPageHeader") blocksTab.value = "header";
  else if (name === "UiSettingsSection") blocksTab.value = "settings";
  else if (name === "UiCtaBand" || name === "UiSiteFooter") blocksTab.value = "cta";
  else if (name === "UiBentoGrid") blocksTab.value = "bento";
  else blocksTab.value = "all";

  if (name === "UiFocusCards" || name === "UiFeatureCompareTable") dataTab.value = "focus";
  else dataTab.value = "all";

  formsTab.value = "all";
}

watch(
  () => props.view,
  () => {
    if (props.focusTarget?.component) {
      syncSubtabForComponent(props.focusTarget.component);
      return;
    }
    formsTab.value = "all";
    dataTab.value = "all";
    blocksTab.value = "settings";
  },
);
watch(
  () => props.focusTarget,
  (next) => {
    if (next?.component) syncSubtabForComponent(next.component);
  },
  { immediate: true },
);

const OverviewExamples = defineAsyncComponent(
  () => import("./examples/OverviewExamples.vue"),
);
const FormsExamples = defineAsyncComponent(
  () => import("./examples/FormsExamples.vue"),
);
const NavigationExamples = defineAsyncComponent(
  () => import("./examples/NavigationExamples.vue"),
);
const OverlaysExamples = defineAsyncComponent(
  () => import("./examples/OverlaysExamples.vue"),
);
const FeedbackExamples = defineAsyncComponent(
  () => import("./examples/FeedbackExamples.vue"),
);
const DataExamples = defineAsyncComponent(
  () => import("./examples/DataExamples.vue"),
);
const BlocksExamples = defineAsyncComponent(
  () => import("./examples/BlocksExamples.vue"),
);
const WorkbenchExamples = defineAsyncComponent(
  () => import("./examples/WorkbenchExamples.vue"),
);
const ControlsPremiumExamples = defineAsyncComponent(
  () => import("./examples/ControlsPremiumExamples.vue"),
);
const AdditionalExamples = defineAsyncComponent(
  () => import("./AdditionalExamples.vue"),
);
</script>

<template>
  <div class="component-examples-root">
    <OverviewExamples
      v-if="view === 'overview'"
      @navigate="emit('navigate', $event)"
    />
    <FormsExamples v-else-if="view === 'forms'" v-model:tab="formsTab" />
    <ControlsPremiumExamples v-else-if="view === 'controls'" />
    <NavigationExamples v-else-if="view === 'navigation'" />
    <OverlaysExamples v-else-if="view === 'overlays'" />
    <FeedbackExamples
      v-else-if="view === 'feedback'"
      @navigate="emit('navigate', $event)"
    />
    <DataExamples v-else-if="view === 'data'" v-model:tab="dataTab" />
    <BlocksExamples
      v-else-if="view === 'blocks'"
      v-model:tab="blocksTab"
      @navigate="emit('navigate', $event)"
    />
    <WorkbenchExamples v-else-if="view === 'workbench'" />

    <UiDialog
      v-model:open="demoDialogOpen"
      title="编辑空间"
      :prevent-close="demoDraft !== demoDraftSaved"
      @close-request="demoDiscard = true"
    >
      <div class="form-stack">
        <UiInput
          v-model="demoDraft"
          label="空间显示名称"
          :error="!demoDraft.trim() ? '名称不能为空' : undefined"
        />
        <UiPopover label="命名帮助">
          <template #trigger>
            <UiButton variant="secondary" size="sm">打开嵌套浮层</UiButton>
          </template>
          <p>Escape 先关闭当前浮层。</p>
        </UiPopover>
        <UiAlert
          v-if="demoDiscard"
          title="修改尚未应用"
          tone="warning"
        >
          <div class="ui-actions">
            <UiButton @click="demoDiscard = false">继续编辑</UiButton>
            <UiButton
              variant="danger"
              @click="
                demoDraft = demoDraftSaved;
                demoDialogOpen = false;
              "
            >
              放弃修改
            </UiButton>
          </div>
        </UiAlert>
      </div>
      <template #footer>
        <UiButton
          @click="
            demoDraft !== demoDraftSaved
              ? (demoDiscard = true)
              : (demoDialogOpen = false)
          "
        >
          取消
        </UiButton>
        <UiButton
          variant="primary"
          :disabled="!demoDraft.trim()"
          @click="applyDemoDraft"
        >
          应用名称
        </UiButton>
      </template>
    </UiDialog>
    <AdditionalExamples
      :view="view"
      :tab="view === 'forms' ? formsTab : view === 'data' ? dataTab : undefined"
    />
  </div>
</template>
