<script setup lang="ts">
import { computed } from "vue";

export interface AvatarStackItem {
  id: string;
  name: string;
  src?: string;
  role?: string;
}

const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<AvatarStackItem>;
    max?: number;
    size?: "sm" | "md" | "lg";
    label?: string;
  }>(),
  {
    max: 4,
    size: "md",
    label: "协作成员",
  },
);

const visible = computed(() => props.items.slice(0, props.max));
const overflow = computed(() => Math.max(0, props.items.length - props.max));
const initials = (name: string) => Array.from(name.trim()).slice(0, 2).join("");
</script>

<template>
  <div class="ui-avatar-stack" :data-size="size" role="group" :aria-label="label">
    <span
      v-for="item in visible"
      :key="item.id"
      class="ui-avatar-stack-item"
      :title="item.role ? `${item.name} · ${item.role}` : item.name"
    >
      <img v-if="item.src" :src="item.src" :alt="item.name" />
      <span v-else>{{ initials(item.name) }}</span>
    </span>
    <span v-if="overflow > 0" class="ui-avatar-stack-more" :aria-label="`还有 ${overflow} 位成员`">
      +{{ overflow }}
    </span>
  </div>
</template>
