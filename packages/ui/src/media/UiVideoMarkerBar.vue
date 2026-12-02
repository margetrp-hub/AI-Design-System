<script setup lang="ts">
export interface VideoMarker {
  id: string;
  timeLabel: string;
  label: string;
}

defineProps<{
  durationLabel: string;
  markers: ReadonlyArray<VideoMarker>;
  activeMarkerId?: string;
}>();

const emit = defineEmits<{ jump: [id: string] }>();
</script>

<template>
  <section class="ui-video-markers" aria-label="时间轴标记点">
    <header class="ui-endpoint-head">
      <strong>时间轴打点</strong>
      <small style="font-family: var(--ui-font-mono); color: var(--ui-muted)">总长 {{ durationLabel }}</small>
    </header>
    <div class="ui-actions">
      <button
        v-for="m in markers"
        :key="m.id"
        type="button"
        class="ui-seg-btn"
        style="border: 1px solid var(--ui-border)"
        :aria-pressed="activeMarkerId === m.id"
        @click="emit('jump', m.id)"
      >
        <code>{{ m.timeLabel }}</code> {{ m.label }}
      </button>
    </div>
  </section>
</template>
