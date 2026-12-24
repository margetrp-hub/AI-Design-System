<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from "vue";
import {
  TagsInputRoot,
  TagsInputItem,
  TagsInputItemText,
  TagsInputInput,
} from "reka-ui";
const model = defineModel<string[]>({ default: () => [] });
const props = withDefaults(
  defineProps<{
    label: string;
    placeholder?: string;
    max?: number;
    disabled?: boolean;
    name?: string;
    hint?: string;
    size?: "sm" | "md";
    delimiter?: string;
    addOnBlur?: boolean;
  }>(),
  { placeholder: "输入后按 Enter", max: 8, size: "md" },
);
const id = useId();
const invalid = ref(false);
const shaking = ref(false);
const leaving = ref<Set<string>>(new Set());
let leaveTimer: ReturnType<typeof setTimeout> | undefined;
const invalidMessage = computed(() =>
  model.value.length >= props.max
    ? `已达上限 ${props.max} 个，先删掉一个再添加。`
    : "这个标签已经有了，换一个试试。",
);
watch(
  model,
  () => {
    invalid.value = false;
  },
  { deep: true },
);
function focusEditor() {
  document.getElementById(id)?.focus();
}
function onInvalid() {
  invalid.value = true;
  shaking.value = false;
  requestAnimationFrame(() => {
    shaking.value = true;
  });
}
function removeTag(tag: string) {
  if (props.disabled || leaving.value.has(tag)) return;
  leaving.value = new Set(leaving.value).add(tag);
  leaveTimer = setTimeout(() => {
    model.value = model.value.filter((item) => item !== tag);
    const next = new Set(leaving.value);
    next.delete(tag);
    leaving.value = next;
    focusEditor();
  }, 190);
}
function onEditorKeydown(event: KeyboardEvent) {
  if (event.key !== "Backspace" || props.disabled) return;
  const input = event.target as HTMLInputElement;
  if (input.value || !model.value.length) return;
  event.preventDefault();
  removeTag(model.value[model.value.length - 1]);
}
onBeforeUnmount(() => clearTimeout(leaveTimer));
</script>
<template>
  <div class="ui-field">
    <label :for="id">{{ label }}</label>
    <TagsInputRoot
      v-model="model"
      :name="name"
      :max="max"
      :disabled="disabled"
      :duplicate="false"
      :delimiter="delimiter"
      :add-on-blur="addOnBlur"
      add-on-paste
      class="ui-tags"
      :class="{ 'ui-shake': shaking }"
      :data-size="size"
      :data-invalid="invalid ? 'true' : undefined"
      @invalid="onInvalid"
      @add-tag="invalid = false"
      @animationend="shaking = false"
      @click="$event.target === $event.currentTarget && focusEditor()"
    >
      <TagsInputItem
        v-for="tag in model"
        :key="tag"
        :value="tag"
        class="ui-tag"
        :data-leaving="leaving.has(tag) ? 'true' : undefined"
      >
        <TagsInputItemText />
        <button
          type="button"
          class="ui-tag-delete"
          :aria-label="'删除标签 ' + tag"
          :disabled="disabled"
          @click.stop="removeTag(tag)"
        >
          ×
        </button>
      </TagsInputItem>
      <TagsInputInput
        :id="id"
        :placeholder="model.length >= max ? '已达上限' : placeholder"
        :aria-describedby="id + '-hint'"
        :aria-invalid="invalid || undefined"
        class="ui-tags-editor"
        @input="invalid = false"
        @keydown="onEditorKeydown"
      />
    </TagsInputRoot>
    <div class="ui-tags-meta">
      <small
        :id="id + '-hint'"
        :class="{ 'ui-error': invalid }"
        :role="invalid ? 'alert' : undefined"
        >{{
          invalid
            ? invalidMessage
            : hint || "Enter 添加，粘贴可拆分，空输入时 Backspace 删末个。"
        }}</small
      >
      <span class="ui-tags-count" aria-hidden="true"
        >{{ model.length }}/{{ max }}</span
      >
    </div>
  </div>
</template>
