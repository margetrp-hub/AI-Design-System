<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    id: string;
    name: string;
    effect: "allow" | "deny";
    cidrOrScope: string;
    enabled?: boolean;
  }>(),
  { enabled: true },
);

const emit = defineEmits<{ toggle: [id: string] }>();
</script>

<template>
  <div class="ui-access-policy">
    <div class="ui-actions">
      <span class="ui-badge" :data-tone="effect === 'allow' ? 'success' : 'danger'">
        {{ effect === "allow" ? "允许" : "拒绝" }}
      </span>
      <strong>{{ name }}</strong>
      <code style="font-size: 12px; color: var(--ui-muted)">{{ cidrOrScope }}</code>
    </div>
    <UiButton size="sm" variant="ghost" @click="emit('toggle', id)">
      {{ enabled ? "已启用" : "已停用" }}
    </UiButton>
  </div>
</template>
