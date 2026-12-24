<script setup lang="ts">
const model = defineModel<boolean>({ default: false });
withDefaults(
  defineProps<{
    label: string;
    disabled?: boolean;
    name?: string;
    size?: "sm" | "md" | "lg";
    /** 轨道内显示开/关状态字，纯白滑块遮住另一侧。 */
    showState?: boolean;
    onLabel?: string;
    offLabel?: string;
    hideLabel?: boolean;
  }>(),
  { size: "md", onLabel: "开", offLabel: "关" },
);
const emit = defineEmits<{ change: [value: boolean] }>();
</script>
<template>
  <label class="ui-switch" :data-size="size">
    <input
      type="checkbox"
      role="switch"
      v-model="model"
      :name="name"
      :disabled="disabled"
      :aria-label="hideLabel ? label : undefined"
      @change="emit('change', model)"
    />
    <span class="ui-switch-track" aria-hidden="true">
      <i v-if="showState" class="ui-switch-state" data-on>{{ onLabel }}</i>
      <i v-if="showState" class="ui-switch-state" data-off>{{ offLabel }}</i>
      <span class="ui-switch-thumb" />
    </span>
    <span v-if="!hideLabel" class="ui-switch-label">{{ label }}</span>
  </label>
</template>
