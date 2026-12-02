<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    role: "user" | "assistant" | "system";
    author?: string;
    avatar?: string;
    timestamp?: string;
    status?: "done" | "thinking" | "streaming" | "error";
    align?: "auto" | "left";
  }>(),
  {
    status: "done",
    align: "auto",
  },
);

const initials = computed(() => {
  const source = props.author?.trim() || (props.role === "user" ? "我" : "AI");
  return Array.from(source).slice(0, 2).join("");
});
</script>

<template>
  <article
    class="ui-chat-message"
    :data-role="role"
    :data-status="status"
    :data-align="align"
  >
    <div v-if="role !== 'system'" class="ui-chat-avatar" aria-hidden="true">
      <slot name="avatar">
        <img v-if="avatar" :src="avatar" :alt="author || role" />
        <span v-else>{{ initials }}</span>
      </slot>
    </div>
    <div class="ui-chat-body">
      <header v-if="author || timestamp" class="ui-chat-meta">
        <span v-if="author" class="ui-chat-author">{{ author }}</span>
        <time v-if="timestamp">{{ timestamp }}</time>
      </header>
      <div v-if="$slots.thinking" class="ui-chat-thinking-slot">
        <slot name="thinking" />
      </div>
      <div class="ui-chat-bubble">
        <div
          v-if="status === 'thinking'"
          class="ui-chat-thinking-dots"
          role="status"
          aria-label="正在思考"
        >
          <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
        </div>
        <slot v-else />
        <span v-if="status === 'streaming'" class="ui-chat-cursor" aria-hidden="true" />
      </div>
      <div v-if="$slots.citations" class="ui-chat-citations">
        <slot name="citations" />
      </div>
      <div v-if="$slots.actions" class="ui-chat-actions">
        <slot name="actions" />
      </div>
    </div>
  </article>
</template>
