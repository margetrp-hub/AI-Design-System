<script setup lang="ts">
import UiButton from "../primitives/UiButton.vue";

export interface NotificationEntry {
  id: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
}

defineProps<{
  title?: string;
  items: ReadonlyArray<NotificationEntry>;
}>();

const emit = defineEmits<{ markAllRead: []; select: [id: string] }>();
</script>

<template>
  <section class="ui-notif-center" :aria-label="title || '消息通知中心'">
    <header class="ui-endpoint-head">
      <strong>{{ title || "消息通知中心" }}</strong>
      <UiButton size="sm" variant="ghost" @click="emit('markAllRead')">全部已读</UiButton>
    </header>
    <div class="ui-scroll-y" style="max-height: 240px">
      <div style="display: grid; gap: var(--ui-space-15)">
        <button
          v-for="item in items"
          :key="item.id"
          type="button"
          class="ui-inbox-row"
          :data-unread="item.unread ? 'true' : 'false'"
          style="width: 100%; text-align: left; cursor: pointer"
          @click="emit('select', item.id)"
        >
          <div>
            <strong style="font-size: var(--ui-font-caption)">{{ item.title }}</strong>
            <div style="font-size: 12px; color: var(--ui-muted)">{{ item.body }}</div>
          </div>
          <small style="color: var(--ui-muted)">{{ item.time }}</small>
        </button>
      </div>
    </div>
  </section>
</template>
