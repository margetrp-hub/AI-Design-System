<script setup lang="ts">
import { computed, ref } from "vue";
import UiButton from "../primitives/UiButton.vue";
import UiCopyButton from "../primitives/UiCopyButton.vue";

const props = withDefaults(
  defineProps<{
    label: string;
    secret: string;
    maskedPreview?: string;
    scopes?: ReadonlyArray<string>;
    lastUsed?: string;
    rotatable?: boolean;
    revokable?: boolean;
  }>(),
  {
    scopes: () => [],
    rotatable: false,
    revokable: false,
  },
);

const emit = defineEmits<{ rotate: []; revoke: [] }>();

const revealed = ref(false);
const maskedText = computed(() => {
  if (props.maskedPreview) return props.maskedPreview;
  if (props.secret.length <= 8) return "••••••••";
  return `${props.secret.slice(0, 4)}••••${props.secret.slice(-4)}`;
});
</script>

<template>
  <section class="ui-secret-field" :aria-label="label">
    <header class="ui-secret-row">
      <strong>{{ label }}</strong>
      <div class="ui-actions">
        <UiButton size="sm" variant="ghost" @click="revealed = !revealed">
          {{ revealed ? "隐藏" : "显示" }}
        </UiButton>
        <UiCopyButton :text="secret" label="复制凭据" />
        <UiButton v-if="rotatable" size="sm" variant="secondary" @click="emit('rotate')">
          轮换
        </UiButton>
        <UiButton v-if="revokable" size="sm" variant="danger" @click="emit('revoke')">
          吊销
        </UiButton>
      </div>
    </header>
    <code class="ui-secret-value">{{ revealed ? secret : maskedText }}</code>
    <div v-if="scopes.length || lastUsed" class="ui-secret-scopes">
      <span v-for="scope in scopes" :key="scope" class="ui-badge" data-tone="neutral">
        {{ scope }}
      </span>
      <span v-if="lastUsed" class="ui-secret-meta">最近使用：{{ lastUsed }}</span>
    </div>
  </section>
</template>
