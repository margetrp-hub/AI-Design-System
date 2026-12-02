<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    description: string;
    confirmKeyword?: string;
    actionLabel?: string;
  }>(),
  {
    actionLabel: "确认执行",
  },
);

const emit = defineEmits<{ confirm: [] }>();
const typed = ref("");
const canConfirm = () => !props.confirmKeyword || typed.value.trim() === props.confirmKeyword;
</script>

<template>
  <section class="ui-danger-zone" :aria-label="title">
    <strong>{{ title }}</strong>
    <p style="margin: 0; font-size: var(--ui-font-caption); color: var(--ui-muted)">{{ description }}</p>
    <div class="ui-actions">
      <input
        v-if="confirmKeyword"
        v-model="typed"
        type="text"
        class="ui-input"
        :placeholder="`输入 ${confirmKeyword} 以确认`"
        aria-label="高危确认口令"
      />
      <UiButton
        variant="danger"
        size="sm"
        :disabled="!canConfirm()"
        @click="emit('confirm')"
      >
        {{ actionLabel }}
      </UiButton>
    </div>
  </section>
</template>
