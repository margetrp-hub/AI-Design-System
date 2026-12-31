<script setup lang="ts">
export interface StepperItem {
  id: string;
  title: string;
  description?: string;
  metric?: string;
  status?: "pending" | "current" | "done" | "error";
}

const current = defineModel<string>("current", { default: "" });

const props = withDefaults(
  defineProps<{
    steps: ReadonlyArray<StepperItem>;
    variant?: "cards" | "dots";
    orientation?: "horizontal" | "vertical";
    clickable?: boolean;
    label?: string;
  }>(),
  {
    variant: "cards",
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
  <ol
    class="ui-stepper"
    :data-variant="variant"
    :data-orientation="orientation"
    :aria-label="label"
  >
    <li
      v-for="(step, idx) in steps"
      :key="step.id"
      class="ui-stepper-step"
      :data-status="resolveStatus(step, idx)"
      :aria-current="resolveStatus(step, idx) === 'current' ? 'step' : undefined"
    >
      <span v-if="variant === 'dots' && step.metric" class="ui-stepper-metric">
        {{ step.metric }}
      </span>
      <span class="ui-stepper-marker" aria-hidden="true">
        {{
          resolveStatus(step, idx) === "done"
            ? "✓"
            : resolveStatus(step, idx) === "error"
              ? "!"
              : variant === "dots"
                ? ""
                : idx + 1
        }}
      </span>
      <div class="ui-stepper-copy">
        <button
          v-if="clickable"
          type="button"
          class="ui-stepper-trigger"
          @click="current = step.id"
        >
          {{ step.title }}
        </button>
        <strong v-else class="ui-stepper-title">{{ step.title }}</strong>
        <small v-if="step.description" class="ui-stepper-desc">{{ step.description }}</small>
      </div>
    </li>
  </ol>
</template>
