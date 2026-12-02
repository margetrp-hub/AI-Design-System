<script setup lang="ts">
import { computed, ref } from "vue";

export interface PricingRow {
  id: string;
  model: string;
  provider: string;
  inputPrice: string;
  outputPrice: string;
  cachePrice?: string;
  multiplier?: string;
  unit?: string;
  effectiveAt?: string;
}

const props = withDefaults(
  defineProps<{
    rows: ReadonlyArray<PricingRow>;
    searchable?: boolean;
    label?: string;
  }>(),
  {
    searchable: true,
    label: "模型价格与倍率矩阵",
  },
);

const query = ref("");

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.rows;
  return props.rows.filter((r) =>
    [r.model, r.provider, r.unit ?? ""].join(" ").toLowerCase().includes(q),
  );
});
</script>

<template>
  <section class="ui-pricing-matrix" :aria-label="label">
    <input
      v-if="searchable"
      v-model="query"
      type="search"
      class="ui-input"
      placeholder="筛选模型或计费供应商…"
      :aria-label="`${label}过滤`"
    />
    <table class="ui-pricing-table">
      <thead>
        <tr>
          <th>模型</th>
          <th>供应商</th>
          <th class="ui-pricing-num">输入</th>
          <th class="ui-pricing-num">输出</th>
          <th class="ui-pricing-num">缓存</th>
          <th class="ui-pricing-num">倍率</th>
          <th>单位</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in filtered" :key="row.id">
          <td>
            <strong>{{ row.model }}</strong>
            <small v-if="row.effectiveAt" style="display: block; color: var(--ui-muted)">
              生效 {{ row.effectiveAt }}
            </small>
          </td>
          <td>{{ row.provider }}</td>
          <td class="ui-pricing-num">{{ row.inputPrice }}</td>
          <td class="ui-pricing-num">{{ row.outputPrice }}</td>
          <td class="ui-pricing-num">{{ row.cachePrice || "—" }}</td>
          <td class="ui-pricing-num">{{ row.multiplier || "1.0x" }}</td>
          <td>{{ row.unit || "/ 1M tokens" }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
