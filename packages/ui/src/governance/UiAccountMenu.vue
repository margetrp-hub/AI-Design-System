<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface AccountAction {
  id: string;
  label: string;
  danger?: boolean;
}

withDefaults(
  defineProps<{
    name: string;
    email: string;
    role?: string;
    actions?: ReadonlyArray<AccountAction>;
  }>(),
  { actions: () => [] },
);

const emit = defineEmits<{ action: [id: string]; signOut: [] }>();
</script>

<template>
  <section class="ui-account-menu" :aria-label="name">
    <div style="display: grid; gap: var(--ui-space-05); border-bottom: 1px solid var(--ui-border); padding-bottom: var(--ui-space-2)">
      <div class="ui-actions">
        <strong>{{ name }}</strong>
        <span v-if="role" class="ui-badge" data-tone="neutral">{{ role }}</span>
      </div>
      <small style="color: var(--ui-muted)">{{ email }}</small>
    </div>
    <div class="ui-actions" style="flex-direction: column; align-items: stretch">
      <UiButton
        v-for="act in actions"
        :key="act.id"
        size="sm"
        :variant="act.danger ? 'danger' : 'ghost'"
        @click="emit('action', act.id)"
      >
        {{ act.label }}
      </UiButton>
      <UiButton size="sm" variant="secondary" @click="emit('signOut')">退出登录</UiButton>
    </div>
  </section>
</template>
