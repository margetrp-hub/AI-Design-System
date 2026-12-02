<script setup lang="ts">
export interface PipelineStage {
  id: string;
  name: string;
  status: "pending" | "running" | "success" | "failed";
  duration?: string;
}

defineProps<{
  title: string;
  stages: ReadonlyArray<PipelineStage>;
}>();
</script>

<template>
  <section class="ui-pipeline-bar" :aria-label="title">
    <strong>{{ title }}</strong>
    <div class="ui-pipeline-stages">
      <div
        v-for="stage in stages"
        :key="stage.id"
        class="ui-pipeline-stage"
        :data-status="stage.status"
      >
        <span>{{ stage.name }}</span>
        <small v-if="stage.duration" style="color: var(--ui-muted)">{{ stage.duration }}</small>
      </div>
    </div>
  </section>
</template>
