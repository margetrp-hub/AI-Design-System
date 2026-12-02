<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const model = defineModel<string>({ default: "" });
defineProps<{ label?: string }>();

const editing = ref(false);
const draft = ref("");

function startEdit() {
  draft.value = model.value;
  editing.value = true;
}

function saveEdit() {
  model.value = draft.value.trim() || model.value;
  editing.value = false;
}
</script>

<template>
  <div class="ui-inline-edit" :aria-label="label || '行内编辑'">
    <template v-if="editing">
      <input v-model="draft" type="text" class="ui-input" :aria-label="label || '编辑内容'" />
      <UiButton size="sm" variant="primary" @click="saveEdit">保存</UiButton>
      <UiButton size="sm" variant="ghost" @click="editing = false">取消</UiButton>
    </template>
    <template v-else>
      <span>{{ model }}</span>
      <UiButton size="sm" variant="ghost" @click="startEdit">编辑</UiButton>
    </template>
  </div>
</template>
