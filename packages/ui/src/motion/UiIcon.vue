<script setup lang="ts">
export type UiIconName =
  | "home" | "task" | "book" | "sparkles" | "gauge" | "activity"
  | "search" | "settings" | "bell" | "folder" | "chart" | "shield"
  | "bot" | "key" | "layers" | "receipt" | "server" | "grid"
  | "message" | "calendar"
  | "user" | "users" | "mail" | "phone" | "map-pin" | "clock"
  | "star" | "heart" | "bookmark" | "download" | "upload" | "trash"
  | "edit" | "copy" | "share" | "link" | "lock" | "unlock"
  | "eye" | "eye-off" | "plus" | "minus" | "x" | "check"
  | "chevron-down" | "arrow-right" | "arrow-up" | "refresh" | "filter"
  | "sort" | "database" | "cloud" | "wifi" | "battery" | "credit-card"
  | "wallet" | "shopping-cart" | "image" | "file" | "mic";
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
      <template v-else-if="name === 'calendar'">
        <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
        <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
        <path class="ui-icon-part-page" d="M14 20.5v-4h4.5" />
      </template>
      <template v-else-if="name === 'user'">
        <circle class="ui-icon-part-lift" cx="12" cy="8" r="3.8" />
        <path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4" />
      </template>
      <template v-else-if="name === 'users'">
        <circle class="ui-icon-part-lift" cx="9" cy="8.5" r="3.5" />
        <path d="M2.8 20c1-3.3 3.4-5 6.2-5s5.2 1.7 6.2 5" />
        <path class="ui-icon-part-flap" d="M16 5.4a3.5 3.5 0 0 1 0 6.2M17.8 15.3c1.7.7 2.9 2.2 3.5 4.7" />
      </template>
      <template v-else-if="name === 'mail'">
        <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
        <path class="ui-icon-part-flap" d="m4 7.5 8 6 8-6" />
      </template>
      <template v-else-if="name === 'phone'">
        <path class="ui-icon-part-bell" d="M5 4h4l1.5 4.5L8 10.5a12.5 12.5 0 0 0 5.5 5.5l2-2.5L20 15v4a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />
      </template>
      <template v-else-if="name === 'map-pin'">
        <path class="ui-icon-part-lift" d="M12 21s-6.5-5.4-6.5-10.4a6.5 6.5 0 1 1 13 0C18.5 15.6 12 21 12 21Z" />
        <circle class="ui-icon-part-eye" cx="12" cy="10.5" r="2.3" />
      </template>
      <template v-else-if="name === 'clock'">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 12V7.5" />
        <path class="ui-icon-part-turn" d="M12 12l3.2 2" />
      </template>
      <template v-else-if="name === 'star'">
        <path class="ui-icon-part-sparkle" d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.9l5.8-.8Z" />
      </template>
      <template v-else-if="name === 'heart'">
        <path class="ui-icon-part-sparkle" d="M12 20s-7.5-4.6-7.5-10A4.4 4.4 0 0 1 12 7.3 4.4 4.4 0 0 1 19.5 10C19.5 15.4 12 20 12 20Z" />
      </template>
      <template v-else-if="name === 'bookmark'">
        <path d="M6.5 3.5h11V20L12 15.8 6.5 20Z" />
        <path class="ui-icon-part-flip" d="M6.5 3.5h11v4h-11Z" />
      </template>
      <template v-else-if="name === 'download'">
        <path class="ui-icon-part-draw" pathLength="1" d="M12 4v10.5m0 0 4-4m-4 4-4-4" />
        <path d="M4.5 17.5v1A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-1" />
      </template>
      <template v-else-if="name === 'upload'">
        <path class="ui-icon-part-lift" d="M12 14.5V4m0 0 4 4m-4-4L8 8" />
        <path d="M4.5 17.5v1A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-1" />
      </template>
      <template v-else-if="name === 'trash'">
        <path class="ui-icon-part-flap" d="M4 6.5h16M9.5 6V4.5A1.5 1.5 0 0 1 11 3h2a1.5 1.5 0 0 1 1.5 1.5V6" />
        <path d="M6 6.5 7 19a2 2 0 0 0 2 1.8h6a2 2 0 0 0 2-1.8l1-12.5" />
        <path class="ui-icon-part-bar" d="M10 10.5v6" />
        <path class="ui-icon-part-bar-2" d="M14 10.5v6" />
      </template>
      <template v-else-if="name === 'edit'">
        <path class="ui-icon-part-draw" pathLength="1" d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
        <path d="M13.5 6.5l3 3" />
      </template>
      <template v-else-if="name === 'copy'">
        <rect class="ui-icon-part-layer-bottom" x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
        <path class="ui-icon-part-layer-top" d="M15.5 8.5v-2A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5v6.5A2.5 2.5 0 0 0 6.5 15.5h2" />
      </template>
      <template v-else-if="name === 'share'">
        <circle class="ui-icon-part-light" cx="6" cy="12" r="2.8" />
        <circle class="ui-icon-part-light-2" cx="17.5" cy="5.5" r="2.8" />
        <circle class="ui-icon-part-sparkle-3" cx="17.5" cy="18.5" r="2.8" />
        <path class="ui-icon-part-draw" pathLength="1" d="m8.5 10.6 6.4-3.7M8.5 13.4l6.4 3.7" />
      </template>
      <template v-else-if="name === 'link'">
        <path class="ui-icon-part-lift" d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5" />
        <path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5" />
      </template>
      <template v-else-if="name === 'lock'">
        <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
        <path class="ui-icon-part-flap" d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
        <circle class="ui-icon-part-light" cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'unlock'">
        <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
        <path class="ui-icon-part-flap" d="M8 10.5V7.8a4 4 0 0 1 7.8-1.2" />
        <circle class="ui-icon-part-light" cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'eye'">
        <path d="M2.8 12S6 5.5 12 5.5 21.2 12 21.2 12 18 18.5 12 18.5 2.8 12 2.8 12Z" />
        <circle class="ui-icon-part-eye" cx="12" cy="12" r="3.2" />
      </template>
      <template v-else-if="name === 'eye-off'">
        <path d="M4 4.8C2.9 6.4 2.4 8 2.4 8.5l1.4 2C5.2 8.3 8.4 5.5 12 5.5c1.5 0 2.9.4 4.1 1M9.9 6.1A9.6 9.6 0 0 1 12 6c6 0 9.6 6 9.6 6a17 17 0 0 1-2.8 3.4M6.6 6.9A16.4 16.4 0 0 0 2.8 12S6 18.5 12 18.5c1.2 0 2.3-.2 3.3-.7" />
        <path class="ui-icon-part-draw" pathLength="1" d="m4 4 16 16" />
      </template>
      <template v-else-if="name === 'plus'">
        <path class="ui-icon-part-draw" pathLength="1" d="M12 5v14M5 12h14" />
      </template>
      <template v-else-if="name === 'minus'">
        <path class="ui-icon-part-draw" pathLength="1" d="M5 12h14" />
      </template>
      <template v-else-if="name === 'x'">
        <path class="ui-icon-part-draw" pathLength="1" d="m6 6 12 12M18 6 6 18" />
      </template>
      <template v-else-if="name === 'check'">
        <path class="ui-icon-part-draw" pathLength="1" d="m4.5 12.5 5 5L19.5 7" />
      </template>
      <template v-else-if="name === 'chevron-down'">
        <path class="ui-icon-part-flip" d="m5.5 9 6.5 6.5L18.5 9" />
      </template>
      <template v-else-if="name === 'arrow-right'">
        <path class="ui-icon-part-draw" pathLength="1" d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />
      </template>
      <template v-else-if="name === 'arrow-up'">
        <path class="ui-icon-part-lift" d="M12 19.5v-15m0 0L6.5 10M12 4.5 17.5 10" />
      </template>
      <template v-else-if="name === 'refresh'">
        <g class="ui-icon-part-turn">
          <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
          <path d="M19.8 3.8v4.4h-4.4" />
        </g>
      </template>
      <template v-else-if="name === 'filter'">
        <path class="ui-icon-part-flap" d="M4 5h16" />
        <path d="M4 5l6.5 7.6V19l3 1.6v-8.1L20 5" />
      </template>
      <template v-else-if="name === 'sort'">
        <path class="ui-icon-part-lift" d="M8 19.5v-14m0 0L4.8 8.7M8 5.5l3.2 3.2" />
        <path class="ui-icon-part-flip" d="M16 4.5v14m0 0 3.2-3.2M16 18.5l-3.2-3.2" />
      </template>
      <template v-else-if="name === 'database'">
        <ellipse class="ui-icon-part-layer-top" cx="12" cy="5.5" rx="7.5" ry="2.8" />
        <path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13" />
        <path class="ui-icon-part-layer-bottom" d="M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8" />
      </template>
      <template v-else-if="name === 'cloud'">
        <path class="ui-icon-part-lift" d="M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.2a4.2 4.2 0 0 1-.5 8.3Z" />
      </template>
      <template v-else-if="name === 'wifi'">
        <path class="ui-icon-part-sparkle" d="M3.5 9.5a13 13 0 0 1 17 0" />
        <path class="ui-icon-part-sparkle-2" d="M6.8 13a8.5 8.5 0 0 1 10.4 0" />
        <path class="ui-icon-part-sparkle-3" d="M9.8 16.3a4.2 4.2 0 0 1 4.4 0" />
        <circle class="ui-icon-part-light" cx="12" cy="19.3" r="1.2" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'battery'">
        <rect x="2.8" y="8" width="16.5" height="8.5" rx="2.5" />
        <path d="M21.8 11v2.5" />
        <rect class="ui-icon-part-bar" x="5.3" y="10.5" width="7" height="3.5" rx="1" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'credit-card'">
        <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
        <path class="ui-icon-part-flap" d="M3 10h18" />
        <path class="ui-icon-part-light" d="M6.5 15h4" />
      </template>
      <template v-else-if="name === 'wallet'">
        <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5Z" />
        <path class="ui-icon-part-flap" d="M20 10.5h-5.5a2.5 2.5 0 0 0 0 5H20" />
        <circle class="ui-icon-part-light" cx="16.8" cy="13" r="1.1" fill="currentColor" stroke="none" />
      </template>
      <template v-else-if="name === 'shopping-cart'">
        <path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.8 8H6" />
        <circle class="ui-icon-part-light" cx="9.5" cy="20.3" r="1.3" />
        <circle class="ui-icon-part-light-2" cx="17.5" cy="20.3" r="1.3" />
      </template>
      <template v-else-if="name === 'image'">
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
        <circle class="ui-icon-part-sparkle" cx="8.8" cy="9.3" r="1.7" />
        <path class="ui-icon-part-layer-bottom" d="m4.5 17.5 5-5 3.5 3.5 2.8-2.8 3.7 3.7" />
      </template>
      <template v-else-if="name === 'file'">
        <path d="M6 3.5h8L19 8.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-14A1.5 1.5 0 0 1 6.5 4Z" />
        <path class="ui-icon-part-page" d="M13.5 3.5v5.5H19" />
        <path class="ui-icon-part-draw" pathLength="1" d="M8.5 13.5h7M8.5 17h5" />
      </template>
      <template v-else>
        <rect class="ui-icon-part-lift" x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
      </template>
    </svg>
  </span>
</template>
