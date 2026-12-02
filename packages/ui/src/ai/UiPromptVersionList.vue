<script setup lang="ts">
export interface PromptVersionEntry {
  version: string;
  note: string;
  updatedAt: string;
  author?: string;
  published?: boolean;
}

const activeVersion = defineModel<string>("activeVersion", { default: "" });

withDefaults(
  defineProps<{
    versions: ReadonlyArray<PromptVersionEntry>;
    label?: string;
  }>(),
  { label: "提示词版本历史" },
);
</script>

<template>
  <section class="ui-prompt-versions" :aria-label="label">
    <button
      v-for="item in versions"
      :key="item.version"
      type="button"
      class="ui-prompt-version-row"
      :aria-current="activeVersion === item.version ? 'true' : undefined"
      @click="activeVersion = item.version"
    >
      <div style="text-align: left">
        <div class="ui-actions">
          <strong>{{ item.version }}</strong>
          <span v-if="item.published" class="ui-badge" data-tone="success">线上版本</span>
        </div>
        <small style="color: var(--ui-muted)">{{ item.note }}</small>
      </div>
      <small style="color: var(--ui-muted)">{{ item.updatedAt }}</small>
    </button>
  </section>
</template>
