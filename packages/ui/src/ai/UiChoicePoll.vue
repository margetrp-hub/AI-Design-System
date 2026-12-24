<script setup lang="ts">
import { computed } from "vue";
import UiButton from "../primitives/UiButton.vue";

export interface ChoicePollOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
  votes?: number;
  disabled?: boolean;
}

const selected = defineModel<string[]>({ default: () => [] });

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    options: ReadonlyArray<ChoicePollOption>;
    multiple?: boolean;
    submitted?: boolean;
    showResults?: boolean;
    submitLabel?: string;
    submittedNote?: string;
    busy?: boolean;
    disabled?: boolean;
  }>(),
  {
    multiple: false,
    submitted: false,
    showResults: false,
    submitLabel: "确认选择",
    busy: false,
    disabled: false,
  },
);

const emit = defineEmits<{ submit: [selected: string[]] }>();

const locked = computed(() => props.disabled || props.busy || props.submitted);
const revealResults = computed(() => props.showResults || props.submitted);

const totalVotes = computed(() => {
  const base = props.options.reduce((sum, opt) => sum + (opt.votes ?? 0), 0);
  if (base > 0) return base;
  return props.submitted && selected.value.length > 0 ? selected.value.length : 0;
});

function toggle(id: string) {
  if (locked.value) return;
  if (props.multiple) {
    selected.value = selected.value.includes(id)
      ? selected.value.filter((item) => item !== id)
      : [...selected.value, id];
  } else {
    selected.value = [id];
  }
}

function pctFor(opt: ChoicePollOption): number {
  const isSel = selected.value.includes(opt.id);
  const count = opt.votes ?? (props.submitted && isSel ? 1 : 0);
  return totalVotes.value > 0 ? Math.round((count / totalVotes.value) * 100) : 0;
}

function onKeyDown(ev: KeyboardEvent) {
  const container = ev.currentTarget as HTMLElement | null;
  if (!container) return;
  const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>(".ui-choice-poll-option:not(:disabled)"));
  const cur = buttons.indexOf(document.activeElement as HTMLButtonElement);
  let next = -1;
  if (ev.key === "ArrowDown") next = (cur + 1) % buttons.length;
  else if (ev.key === "ArrowUp") next = (cur - 1 + buttons.length) % buttons.length;
  else if (ev.key === "Home") next = 0;
  else if (ev.key === "End") next = buttons.length - 1;
  if (next >= 0) {
    ev.preventDefault();
    buttons[next]?.focus();
  }
}
</script>

<template>
  <article
    class="ui-choice-poll"
    :data-multiple="multiple ? 'true' : undefined"
    :data-submitted="submitted ? 'true' : undefined"
    :aria-label="title"
  >
    <header class="ui-choice-poll-head">
      <div class="ui-choice-poll-title-row">
        <h4 class="ui-choice-poll-title">{{ title }}</h4>
        <span class="ui-choice-poll-mode">{{ multiple ? "可多选" : "单选" }}</span>
      </div>
      <p v-if="description" class="ui-choice-poll-desc">{{ description }}</p>
    </header>

    <div
      class="ui-choice-poll-options"
      :role="multiple ? 'group' : 'radiogroup'"
      :aria-label="title"
      @keydown="onKeyDown"
    >
      <button
        v-for="opt in options"
        :key="opt.id"
        type="button"
        :role="multiple ? 'checkbox' : 'radio'"
        :aria-checked="selected.includes(opt.id)"
        :disabled="locked || opt.disabled"
        class="ui-choice-poll-option"
        :data-selected="selected.includes(opt.id) ? 'true' : undefined"
        @click="toggle(opt.id)"
      >
        <span v-if="revealResults" class="ui-choice-poll-bar" aria-hidden="true" :style="{ width: `${pctFor(opt)}%` }" />
        <span class="ui-choice-poll-option-content">
          <span class="ui-choice-poll-indicator" aria-hidden="true">{{ selected.includes(opt.id) ? "✓" : "" }}</span>
          <span class="ui-choice-poll-copy">
            <span class="ui-choice-poll-label-row">
              <span class="ui-choice-poll-label">{{ opt.label }}</span>
              <span v-if="opt.recommended" class="ui-choice-poll-rec">推荐</span>
            </span>
            <small v-if="opt.description" class="ui-choice-poll-opt-desc">{{ opt.description }}</small>
          </span>
          <span v-if="revealResults" class="ui-choice-poll-pct">{{ pctFor(opt) }}%</span>
        </span>
      </button>
    </div>

    <footer class="ui-choice-poll-foot">
      <span v-if="submitted" class="ui-choice-poll-status">
        {{ submittedNote || `已确认 ${selected.length} 项选择` }}
      </span>
      <UiButton
        v-else
        type="button"
        size="sm"
        variant="primary"
        :disabled="locked || selected.length === 0"
        @click="emit('submit', [...selected])"
      >
        {{ busy ? "提交中…" : submitLabel }}
      </UiButton>
      <slot name="footer" />
    </footer>
  </article>
</template>
