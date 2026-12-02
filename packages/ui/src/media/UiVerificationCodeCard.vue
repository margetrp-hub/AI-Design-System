<script setup lang="ts">
import UiCopyButton from "../primitives/UiCopyButton.vue";

withDefaults(
  defineProps<{
    service: string;
    code: string;
    expiresIn?: string;
    sender?: string;
  }>(),
  {},
);
</script>

<template>
  <article class="ui-verify-code-card" :aria-label="service">
    <header class="ui-endpoint-head">
      <strong>{{ service }}</strong>
      <small v-if="expiresIn" style="color: var(--ui-muted)">有效 {{ expiresIn }}</small>
    </header>
    <div class="ui-endpoint-head">
      <span class="ui-verify-code">{{ code }}</span>
      <UiCopyButton :text="code" label="复制验证码" />
    </div>
    <small v-if="sender" style="color: var(--ui-muted)">来源：{{ sender }}</small>
  </article>
</template>
