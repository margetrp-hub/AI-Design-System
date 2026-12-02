<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface WizardStep {
  id: string;
  title: string;
}

const activeStep = defineModel<number>("activeStep", { default: 0 });

const props = defineProps<{
  title: string;
  steps: ReadonlyArray<WizardStep>;
}>();

const emit = defineEmits<{ finish: [] }>();
const isLast = computed(() => activeStep.value >= props.steps.length - 1);
</script>

<template>
  <section class="ui-wizard-shell" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <small style="color: var(--ui-muted)">步骤 {{ activeStep + 1 }} / {{ steps.length }}</small>
    </header>
    <div class="ui-actions">
      <span
        v-for="(step, idx) in steps"
        :key="step.id"
        class="ui-badge"
        :data-tone="idx === activeStep ? 'accent' : idx < activeStep ? 'success' : 'neutral'"
      >
        {{ idx + 1 }}. {{ step.title }}
      </span>
    </div>
    <div>
      <slot />
    </div>
    <footer class="ui-endpoint-head">
      <UiButton
        size="sm"
        variant="ghost"
        :disabled="activeStep <= 0"
        @click="activeStep = Math.max(0, activeStep - 1)"
      >
        上一步
      </UiButton>
      <UiButton
        size="sm"
        variant="primary"
        @click="isLast ? emit('finish') : (activeStep = Math.min(steps.length - 1, activeStep + 1))"
      >
        {{ isLast ? "完成配置" : "下一步" }}
      </UiButton>
    </footer>
  </section>
</template>
