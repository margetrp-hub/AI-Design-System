<script setup lang="ts">
export interface StepperItem {
  id: string;
  title: string;
  description?: string;
  status?: "pending" | "current" | "done" | "error";
}

const current = defineModel<string>("current", { default: "" });

const props = withDefaults(
  defineProps<{
    steps: ReadonlyArray<StepperItem>;
    orientation?: "horizontal" | "vertical";
    clickable?: boolean;
    label?: string;
  }>(),
  {
    orientation: "horizontal",
    clickable: false,
    label: "流程步骤",
  },
);

function resolveStatus(step: StepperItem, index: number) {
  if (step.status) return step.status;
  if (current.value === step.id) return "current";
  const currentIdx = props.steps.findIndex((s) => s.id === current.value);
  return currentIdx > index ? "done" : "pending";
}
</script>

<template>
  <ol class="ui-stepper" :data-orientation="orientation" :aria-label="label">
    <li
      v-for="(step, idx) in steps"
      :key="step.id"
      class="ui-stepper-step"
      :data-status="resolveStatus(step, idx)"
      :aria-current="resolveStatus(step, idx) === 'current' ? 'step' : undefined"
    >
      <span class="ui-stepper-marker" aria-hidden="true">
        {{ resolveStatus(step, idx) === "done" ? "✓" : resolveStatus(step, idx) === "error" ? "!" : idx + 1 }}
      </span>
      <div style="display: grid; gap: var(--ui-space-05)">
        <button
          v-if="clickable"
          type="button"
          style="border: 0; background: transparent; padding: 0; font: inherit; font-weight: 600; text-align: left; color: inherit; cursor: pointer"
          @click="current = step.id"
        >
          {{ step.title }}
        </button>
        <strong v-else style="font-size: var(--ui-font-caption)">{{ step.title }}</strong>
        <small v-if="step.description" style="color: var(--ui-muted)">{{ step.description }}</small>
      </div>
    </li>
  </ol>
</template>
