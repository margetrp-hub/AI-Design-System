<script setup lang="ts">
import { computed, ref, watch } from "vue";
import "@ai-design-system/styles/ai.css";
import "@ai-design-system/styles/effects.css";
import "@ai-design-system/styles/desktop-shell.css";
import { UiTheme, type Theme } from "@ai-design-system/ui";
import { designCases, type DesignCaseId } from "./design-cases";
import ProductCases from "./templates/ProductCases.vue";
import WorkspaceCases from "./templates/WorkspaceCases.vue";
import ConsumerCases from "./templates/ConsumerCases.vue";
import AiDataCases from "./templates/AiDataCases.vue";

const props = withDefaults(
  defineProps<{
    caseId: DesignCaseId;
    preview?: boolean;
    theme?: Partial<Theme>;
  }>(),
  { preview: false },
);

const emit = defineEmits<{ action: [name: string] }>();

const definition = computed(
  () => designCases.find((item) => item.id === props.caseId) ?? designCases[0],
);

const message = ref("");

function onAction(text: string) {
  message.value = text;
  emit("action", text);
}

watch(
  () => props.caseId,
  () => {
    message.value = "";
  },
);
</script>

<template>
  <UiTheme
    v-bind="{ ...definition.theme, ...theme }"
    class="ui-design-case"
    :data-case="caseId"
    :data-preview="preview"
    :aria-label="definition.name"
  >
    <div v-if="!preview" class="case-demo-label">
      原创设计演绎 · 交互与数据仅在本页本地模拟
    </div>

    <ProductCases
      v-if="caseId === 'apple' || caseId === 'stripe' || caseId === 'brutal-drop' || caseId === 'ios-spatial'"
      :case-id="caseId"
      :preview="preview"
      @action="onAction"
    />
    <WorkspaceCases
      v-else-if="caseId === 'vercel' || caseId === 'linear' || caseId === 'nexus-command' || caseId === 'material-flow'"
      :case-id="caseId"
      :preview="preview"
      @action="onAction"
    />
    <ConsumerCases
      v-else-if="caseId === 'astryx' || caseId === 'kinetic'"
      :case-id="caseId"
      :preview="preview"
      @action="onAction"
    />
    <AiDataCases
      v-else
      :case-id="caseId"
      :preview="preview"
      @action="onAction"
    />

    <p v-if="message && !preview" role="status" class="case-receipt">
      {{ message }}
    </p>
  </UiTheme>
</template>
