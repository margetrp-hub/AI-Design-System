<script setup lang="ts">
import { onBeforeUnmount, ref, useId, watch } from "vue";
import {
  TagsInputRoot,
  TagsInputItem,
  TagsInputItemText,
  TagsInputItemDelete,
  TagsInputInput,
} from "reka-ui";

const model = defineModel<string[]>({ default: () => [] });
withDefaults(
  defineProps<{
    label: string;
    placeholder?: string;
    max?: number;
    disabled?: boolean;
    name?: string;
  }>(),
  { placeholder: "输入后按 Enter", max: 8 },
);
const id = useId();
const invalid = ref(false);
const shaking = ref(false);
let shakeTimer: ReturnType<typeof setTimeout> | undefined;

function handleInvalid() {
  invalid.value = true;
  shaking.value = false;
  clearTimeout(shakeTimer);
  requestAnimationFrame(() => {
    shaking.value = true;
    shakeTimer = setTimeout(() => {
      shaking.value = false;
    }, 450);
  });
}

watch(
  model,
  () => {
    invalid.value = false;
  },
  { deep: true },
);

onBeforeUnmount(() => {
  clearTimeout(shakeTimer);
});
</script>
<template>
  <div class="ui-field">
    <div class="ui-tags-header">
      <label :for="id">{{ label }}</label>
      <span class="ui-tags-counter" :data-full="model.length >= max || undefined" aria-hidden="true">
        {{ model.length }} / {{ max }}
      </span>
    </div>
    <TagsInputRoot
      v-model="model"
      :name="name"
      :max="max"
      :disabled="disabled"
      :duplicate="false"
      add-on-paste
      class="ui-tags"
      :class="{ 'ui-shake': shaking }"
      :data-invalid="invalid || undefined"
      @invalid="handleInvalid"
      @add-tag="invalid = false"
    >
      <TagsInputItem
        v-for="tag in model"
        :key="tag"
        :value="tag"
        class="ui-tag"
      >
        <TagsInputItemText />
        <TagsInputItemDelete
          aria-labelledby=""
          :aria-label="'删除标签 ' + tag"
          class="ui-tag-delete"
        >
          <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
            <path d="M3 3l6 6M9 3l-6 6" />
          </svg>
        </TagsInputItemDelete>
      </TagsInputItem>
      <TagsInputInput
        :id="id"
        :placeholder="placeholder"
        :aria-describedby="id + '-hint'"
        class="ui-tags-editor"
        @input="invalid = false"
      />
    </TagsInputRoot>
    <small
      :id="id + '-hint'"
      :class="{ 'ui-error': invalid }"
      :role="invalid ? 'alert' : undefined"
    >{{
      invalid
        ? "标签重复或已达数量上限，请修改后重试。"
        : "Enter 添加，逗号分隔；空输入时可用方向键和 Backspace 删除标签。"
    }}</small>
  </div>
</template>
