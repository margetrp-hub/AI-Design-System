<script setup lang="ts">
export interface TickerItem {
  id: string;
  tag: string;
  text: string;
  time: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
}

withDefaults(
  defineProps<{
    title?: string;
    items: ReadonlyArray<TickerItem>;
  }>(),
  { title: "实时播报流" },
);
</script>

<template>
  <section class="ui-screen-ticker" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <span class="ui-badge" data-tone="info">{{ items.length }} 条</span>
    </header>
    <ul class="ui-screen-ticker-list">
      <li v-for="item in items" :key="item.id" class="ui-screen-ticker-item">
        <div class="ui-actions">
          <span class="ui-badge" :data-tone="item.tone ?? 'neutral'">{{ item.tag }}</span>
          <span>{{ item.text }}</span>
        </div>
        <small style="color: var(--ui-muted); font-variant-numeric: tabular-nums">{{ item.time }}</small>
      </li>
    </ul>
  </section>
</template>
