<script setup lang="ts">
withDefaults(
  defineProps<{
    role: string;
    tier?: "owner" | "admin" | "member" | "guest";
  }>(),
  { tier: "member" },
);
</script>

<template>
  <span class="ui-role-badge" :data-tier="tier">
    {{ role }}
  </span>
</template>
