<script setup lang="ts">
export interface FeatureCompareRow {
  feature: string;
  tiers: Record<string, string | boolean>;
}

defineProps<{
  tierNames: ReadonlyArray<string>;
  rows: ReadonlyArray<FeatureCompareRow>;
  label?: string;
}>();
</script>

<template>
  <section class="ui-feature-compare ui-scroll-x" :aria-label="label || '方案能力对比表'">
    <table class="ui-feature-table">
      <thead>
        <tr>
          <th>能力项</th>
          <th v-for="tier in tierNames" :key="tier">{{ tier }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.feature">
          <td><strong>{{ row.feature }}</strong></td>
          <td v-for="tier in tierNames" :key="tier">
            <span v-if="typeof row.tiers[tier] === 'boolean'">
              {{ row.tiers[tier] ? "✓" : "—" }}
            </span>
            <span v-else>{{ row.tiers[tier] ?? "—" }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
