<script setup lang="ts">
export interface TenantOption {
  id: string;
  name: string;
  plan?: string;
  membersCount?: number;
}

const currentId = defineModel<string>("currentId", { default: "" });

withDefaults(
  defineProps<{
    tenants: ReadonlyArray<TenantOption>;
    label?: string;
  }>(),
  { label: "切换工作区" },
);
</script>

<template>
  <nav class="ui-tenant-switcher" :aria-label="label">
    <button
      v-for="tenant in tenants"
      :key="tenant.id"
      type="button"
      class="ui-tenant-btn"
      :aria-current="currentId === tenant.id ? 'true' : undefined"
      @click="currentId = tenant.id"
    >
      <div>
        <strong>{{ tenant.name }}</strong>
        <small v-if="tenant.membersCount !== undefined" style="margin-left: 6px; color: var(--ui-muted)">
          {{ tenant.membersCount }} 人
        </small>
      </div>
      <span v-if="tenant.plan" class="ui-badge" data-tone="neutral">{{ tenant.plan }}</span>
    </button>
  </nav>
</template>
