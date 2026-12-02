<script setup lang="ts">
export interface MilestoneNode {
  id: string;
  title: string;
  date: string;
  status: "done" | "active" | "upcoming";
  note?: string;
}

defineProps<{
  milestones: ReadonlyArray<MilestoneNode>;
  label?: string;
}>();
</script>

<template>
  <ol class="ui-milestone-track" :aria-label="label || '交付里程碑'">
    <li
      v-for="item in milestones"
      :key="item.id"
      class="ui-milestone-item"
      :data-status="item.status"
    >
      <div class="ui-actions">
        <strong>{{ item.title }}</strong>
        <small style="color: var(--ui-muted)">{{ item.date }}</small>
      </div>
      <small v-if="item.note" style="color: var(--ui-muted)">{{ item.note }}</small>
    </li>
  </ol>
</template>
