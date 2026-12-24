<script setup lang="ts">
export type UiIconName =
  | "home" | "task" | "book" | "sparkles" | "gauge" | "activity"
  | "search" | "settings" | "bell" | "folder" | "chart" | "shield"
  | "bot" | "key" | "layers" | "receipt" | "server" | "grid"
  | "message" | "calendar";
withDefaults(defineProps<{ name: UiIconName; size?: number; label?: string }>(), { size: 20 });
</script>
<template>
  <span class="ui-icon" :data-icon="name" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : true">
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <template v-if="name === 'home'">
        <path class="ui-icon-part-lift" d="M4 11.5 12 4l8 7.5" />
        <path d="M6.5 9.5V20h11V9.5" />
        <path class="ui-icon-part-flip" d="M10 20v-5h4v5" />
      </template>
      <template v-else-if="name === 'task'">
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <path class="ui-icon-part-draw" pathLength="1" d="m8.5 12.5 2.5 2.5 4.5-5.5" />
      </template>
      <template v-else-if="name === 'book'">
        <path d="M12 6c-1.8-1.4-4.2-2-7-2v14c2.8 0 5.2.6 7 2 1.8-1.4 4.2-2 7-2V4c-2.8 0-5.2.6-7 2Z" />
        <path d="M12 6v14" />
        <path class="ui-icon-part-page" d="M12 6c1.8-1.4 4.2-2 7-2v14c-2.8 0-5.2.6-7 2Z" />
      </template>
      <template v-else-if="name === 'sparkles'">
        <path class="ui-icon-part-sparkle" d="M11 4l1.2 3.8L16 9l-3.8 1.2L11 14l-1.2-3.8L6 9l3.8-1.2Z" />
        <path class="ui-icon-part-sparkle-2" d="M18.5 13.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7Z" />
        <circle class="ui-icon-part-sparkle-3" cx="6" cy="17.5" r="1.1" />
      </template>
      <template v-else-if="name === 'gauge'">
        <path d="M4.5 18a8.5 8.5 0 1 1 15 0" />
        <path class="ui-icon-part-gauge" d="M12 17.5 15.5 10" />
        <circle cx="12" cy="17.5" r="1.3" />
      </template>
      <template v-else-if="name === 'activity'">
        <path class="ui-icon-part-draw" pathLength="1" d="M3 12h4l2.5-6 4 12 2.5-6h5" />
      </template>
      <template v-else-if="name === 'search'">
        <circle class="ui-icon-part-lift" cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </template>
      <template v-else-if="name === 'settings'">
        <g class="ui-icon-part-turn">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" />
        </g>
      </template>
      <template v-else-if="name === 'bell'">
        <g class="ui-icon-part-bell">
          <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15Z" />
          <path class="ui-icon-part-sparkle-2" d="M10 21a2.2 2.2 0 0 0 4 0" />
        </g>
      </template>
      <template v-else-if="name === 'folder'">
        <path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />
        <path class="ui-icon-part-flap" d="M3.5 10h17l-1.6 8.2a2 2 0 0 1-2 1.8H5.6a2 2 0 0 1-2-1.6Z" />
      </template>
      <template v-else-if="name === 'chart'">
        <path d="M4 4v16h16" />
        <path class="ui-icon-part-bar" d="M8.5 16v-5" />
        <path class="ui-icon-part-bar-2" d="M12.5 16V8" />
        <path class="ui-icon-part-bar-3" d="M16.5 16v-7" />
      </template>
      <template v-else-if="name === 'shield'">
        <path d="M12 3.5 5 6v5.5c0 4.6 3 7.7 7 9 4-1.3 7-4.4 7-9V6Z" />
        <path class="ui-icon-part-draw" pathLength="1" d="m9 11.8 2.2 2.2 4-4.4" />
      </template>
      <template v-else-if="name === 'bot'">
        <path class="ui-icon-part-lift" d="M12 7V4M12 4h.01" />
        <rect x="4.5" y="7" width="15" height="12" rx="3.5" />
        <circle class="ui-icon-part-eye" cx="9" cy="13" r="1.15" fill="currentColor" stroke="none" />
        <circle class="ui-icon-part-eye" cx="15" cy="13" r="1.15" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'key'">
        <g class="ui-icon-part-turn">
          <circle cx="8" cy="15" r="4.5" />
          <path d="m11.2 11.8 8.3-8.3M16 7l3 3M13 10l2.5 2.5" />
        </g>
      </template>
      <template v-else-if="name === 'layers'">
        <path class="ui-icon-part-layer-top" d="m12 4 8.5 4.5L12 13 3.5 8.5Z" />
        <path d="m4.5 12.5 7.5 4 7.5-4" />
        <path class="ui-icon-part-layer-bottom" d="m4.5 16.5 7.5 4 7.5-4" />
      </template>
      <template v-else-if="name === 'receipt'">
        <path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 20Z" />
        <path class="ui-icon-part-draw" pathLength="1" d="M9 8h6M9 12h6" />
      </template>
      <template v-else-if="name === 'server'">
        <rect x="4" y="4.5" width="16" height="6.5" rx="2" />
        <rect x="4" y="13" width="16" height="6.5" rx="2" />
        <circle class="ui-icon-part-light" cx="7.5" cy="7.8" r="1" fill="currentColor" stroke="none" />
        <circle class="ui-icon-part-light-2" cx="7.5" cy="16.3" r="1" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'grid'">
        <rect class="ui-icon-part-flip" x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect class="ui-icon-part-flip" x="13" y="13" width="7" height="7" rx="2" />
      </template>
      <template v-else-if="name === 'message'">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H12l-5 4v-4H6.5A2.5 2.5 0 0 1 4 14.5Z" />
        <path class="ui-icon-part-draw" pathLength="1" d="M8 9.5h8M8 13h5" />
      </template>
      <template v-else>
        <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
        <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
        <path class="ui-icon-part-page" d="M14 20.5v-4h4.5" />
      </template>
    </svg>
  </span>
</template>
