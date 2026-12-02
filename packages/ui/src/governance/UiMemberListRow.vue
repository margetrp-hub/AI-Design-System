<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    id: string;
    name: string;
    email: string;
    role: string;
    status?: "active" | "invited" | "suspended";
  }>(),
  { status: "active" },
);

const emit = defineEmits<{ changeRole: [id: string]; remove: [id: string] }>();
</script>

<template>
  <article class="ui-member-row" :aria-label="name">
    <div>
      <div class="ui-actions">
        <strong>{{ name }}</strong>
        <span class="ui-badge" data-tone="neutral">{{ role }}</span>
        <span
          v-if="status !== 'active'"
          class="ui-badge"
          :data-tone="status === 'invited' ? 'info' : 'danger'"
        >
          {{ status === "invited" ? "待接受" : "已冻结" }}
        </span>
      </div>
      <small style="color: var(--ui-muted)">{{ email }}</small>
    </div>
    <div class="ui-actions">
      <UiButton size="sm" variant="ghost" @click="emit('changeRole', id)">调整角色</UiButton>
      <UiButton size="sm" variant="danger" @click="emit('remove', id)">移除</UiButton>
    </div>
  </article>
</template>
