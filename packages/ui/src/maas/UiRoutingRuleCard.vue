<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface RoutingTarget {
  id: string;
  name: string;
  weight: number;
  fallback?: boolean;
}

withDefaults(
  defineProps<{
    name: string;
    strategy: "weighted" | "failover" | "latency" | "cost";
    enabled?: boolean;
    targets: ReadonlyArray<RoutingTarget>;
  }>(),
  { enabled: true },
);

const emit = defineEmits<{ toggle: []; edit: [] }>();
</script>

<template>
  <article class="ui-routing-card" :aria-label="name">
    <header class="ui-endpoint-head">
      <div class="ui-actions">
        <strong>{{ name }}</strong>
        <span class="ui-badge" data-tone="info">{{ strategy }}</span>
      </div>
      <span class="ui-badge" :data-tone="enabled ? 'success' : 'neutral'">
        {{ enabled ? "启用" : "停用" }}
      </span>
    </header>
    <ul style="margin: 0; padding-left: var(--ui-space-4); display: grid; gap: var(--ui-space-1); font-size: var(--ui-font-caption)">
      <li v-for="target in targets" :key="target.id">
        {{ target.name }} · 权重 {{ target.weight }}%
        <span v-if="target.fallback" class="ui-badge" data-tone="warning">备援</span>
      </li>
    </ul>
    <div class="ui-actions">
      <UiButton size="sm" variant="secondary" @click="emit('toggle')">
        {{ enabled ? "暂停规则" : "启用规则" }}
      </UiButton>
      <UiButton size="sm" variant="ghost" @click="emit('edit')">编辑路由</UiButton>
    </div>
  </article>
</template>
