<script setup lang="ts">
import { computed, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    count?: number;
    max?: number;
    label?: string;
    ringing?: boolean;
  }>(),
  {
    count: 0,
    max: 99,
    label: "消息通知",
    ringing: false,
  },
);

const emit = defineEmits<{ click: [event: MouseEvent] }>();
const pulseKey = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.count,
  (next, prev) => {
    if (next > prev) {
      pulseKey.value = true;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        pulseKey.value = false;
      }, 650);
    }
  },
);

const badgeText = computed(() => {
  if (props.count <= 0) return "";
  return props.count > props.max ? `${props.max}+` : String(props.count);
});
</script>

<template>
  <button
    type="button"
    class="ui-notify-bell"
    :data-ringing="ringing || pulseKey ? 'true' : undefined"
    :aria-label="`${label}${count > 0 ? `，${count} 条未读` : ''}`"
    @click="emit('click', $event)"
  >
    <svg class="ui-notify-bell-svg" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d="M10 3a4.5 4.5 0 0 0-4.5 4.5v3.1L4 13.2h12l-1.5-2.6V7.5A4.5 4.5 0 0 0 10 3Zm-1.8 11.8a2 2 0 0 0 3.6 0"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span v-if="badgeText" class="ui-notify-bell-badge ui-tabular-nums" aria-live="polite">
      {{ badgeText }}
    </span>
  </button>
</template>
