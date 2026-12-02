<script setup lang="ts">
import { ref } from "vue";
import UiButton from "../primitives/UiButton.vue";

withDefaults(
  defineProps<{
    title?: string;
    setupKey: string;
    recoveryCodes?: ReadonlyArray<string>;
    verified?: boolean;
  }>(),
  {
    title: "双因素认证 (2FA)",
    recoveryCodes: () => [],
    verified: false,
  },
);

const emit = defineEmits<{ verify: [code: string] }>();
const code = ref("");
</script>

<template>
  <section class="ui-two-factor" :aria-label="title">
    <header class="ui-endpoint-head">
      <strong>{{ title }}</strong>
      <span class="ui-badge" :data-tone="verified ? 'success' : 'warning'">
        {{ verified ? "已保护" : "待验证" }}
      </span>
    </header>
    <div style="font-size: var(--ui-font-caption)">
      密钥：<code class="ui-secret-value">{{ setupKey }}</code>
    </div>
    <form class="ui-actions" @submit.prevent="emit('verify', code.trim())">
      <input
        v-model="code"
        type="text"
        inputmode="numeric"
        maxlength="6"
        class="ui-input"
        placeholder="输入 6 位动态验证码"
        aria-label="6 位动态验证码"
      />
      <UiButton type="submit" size="sm" variant="primary">验证启用</UiButton>
    </form>
    <div v-if="recoveryCodes.length" class="ui-recovery-codes" aria-label="备用恢复码">
      <code v-for="item in recoveryCodes" :key="item">{{ item }}</code>
    </div>
  </section>
</template>
