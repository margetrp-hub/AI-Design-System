<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";

const props = withDefaults(
  defineProps<{
    label?: string;
    placeholder?: string;
    completion?: string;
    suggestions?: ReadonlyArray<string>;
    disabled?: boolean;
    hint?: string;
  }>(),
  {
    label: "",
    placeholder: "输入指令或关键词，支持行内幽灵补全…",
    completion: "",
    suggestions: () => [],
    disabled: false,
    hint: "",
  },
);

const value = defineModel<string>({ default: "" });
const emit = defineEmits<{
  accept: [text: string, mode: "full" | "word"];
  submit: [text: string];
}>();

const id = useId();
const helpId = `${id}-help`;
const inputEl = ref<HTMLInputElement | null>(null);
const composing = ref(false);
const dismissed = ref(false);

watch(value, () => {
  dismissed.value = false;
});

function resolveGhostSuffix(current: string): string {
  if (!current || composing.value || dismissed.value || props.disabled) {
    return "";
  }
  const lower = current.toLowerCase();
  if (props.completion) {
    if (
      props.completion.toLowerCase().startsWith(lower) &&
      props.completion.length > current.length
    ) {
      return props.completion.slice(current.length);
    }
    return "";
  }
  for (const item of props.suggestions) {
    if (
      item &&
      item.length > current.length &&
      item.toLowerCase().startsWith(lower)
    ) {
      return item.slice(current.length);
    }
  }
  return "";
}

const ghostSuffix = computed(() => resolveGhostSuffix(value.value));

function takeNextChunk(suffix: string): string {
  const match = suffix.match(/^(\s*[A-Za-z0-9_-]+|\s*[\u4e00-\u9fa5]{1,2}|\s*\S+)/);
  return match ? match[0] : suffix;
}

function acceptFull() {
  if (!ghostSuffix.value) return;
  const next = value.value + ghostSuffix.value;
  value.value = next;
  emit("accept", next, "full");
  inputEl.value?.focus();
}

function acceptWord() {
  if (!ghostSuffix.value) return;
  const chunk = takeNextChunk(ghostSuffix.value);
  const next = value.value + chunk;
  value.value = next;
  emit("accept", next, "word");
}

function onKeyDown(event: KeyboardEvent) {
  if (event.isComposing || composing.value || event.keyCode === 229) return;
  if (event.key === "Tab" && ghostSuffix.value) {
    event.preventDefault();
    acceptFull();
    return;
  }
  if (event.key === "ArrowRight" && ghostSuffix.value) {
    const el = inputEl.value;
    const atEnd =
      el &&
      el.selectionStart === value.value.length &&
      el.selectionEnd === value.value.length;
    if (atEnd) {
      event.preventDefault();
      acceptWord();
    }
    return;
  }
  if (event.key === "Escape" && ghostSuffix.value) {
    event.preventDefault();
    dismissed.value = true;
    return;
  }
  if (event.key === "Enter" && value.value.trim()) {
    emit("submit", value.value.trim());
  }
}

const activeHint = computed(() => {
  if (props.hint) return props.hint;
  if (ghostSuffix.value) return "按 Tab 接纳全部补全，→ 逐词接纳，Esc 忽略";
  return "";
});
</script>

<template>
  <div class="ui-ghost-input-wrap">
    <label v-if="label" :for="id" class="ui-ghost-input-label">{{ label }}</label>
    <div class="ui-ghost-input-box" :data-has-ghost="ghostSuffix ? 'true' : undefined">
      <div class="ui-ghost-input-stage">
        <div class="ui-ghost-input-mirror" aria-hidden="true">
          <span class="ui-ghost-input-typed">{{ value }}</span
          ><span v-if="ghostSuffix" class="ui-ghost-input-suffix">{{ ghostSuffix }}</span>
        </div>
        <input
          :id="id"
          ref="inputEl"
          v-model="value"
          type="text"
          class="ui-ghost-input-field"
          :placeholder="placeholder"
          :disabled="disabled"
          :aria-describedby="activeHint ? helpId : undefined"
          autocomplete="off"
          spellcheck="false"
          @compositionstart="composing = true"
          @compositionend="composing = false"
          @keydown="onKeyDown"
        />
      </div>
      <div v-if="ghostSuffix" class="ui-ghost-input-hints">
        <button
          type="button"
          class="ui-ghost-input-accept ui-hit-expand"
          aria-label="接纳整句补全"
          @mousedown.prevent
          @click="acceptFull"
        >
          <span class="ui-ghost-input-kbd-only">Tab</span>
          <span>接纳</span>
        </button>
      </div>
    </div>
    <span v-if="activeHint" :id="helpId" class="ui-ghost-input-help" aria-live="polite">
      {{ activeHint }}
    </span>
  </div>
</template>
