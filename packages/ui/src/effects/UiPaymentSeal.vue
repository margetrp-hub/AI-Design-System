<script setup lang="ts">
import { computed } from "vue";

export type PaymentSealStatus = "idle" | "processing" | "sealed" | "failed";

const props = withDefaults(
  defineProps<{
    status?: PaymentSealStatus;
    amount: string | number;
    currency?: string;
    title?: string;
    subtitle?: string;
    referenceId?: string;
    sealLabel?: string;
  }>(),
  {
    status: "idle",
    currency: "¥",
    title: "交易核验印章",
    sealLabel: "VERIFIED",
  },
);

const statusText = computed(() => {
  if (props.status === "processing") return "核验签名中";
  if (props.status === "sealed") return "印章已落定";
  if (props.status === "failed") return "核验未通过";
  return "等待签章确认";
});
</script>

<template>
  <article class="ui-payment-seal" :data-status="status" :aria-label="title">
    <div class="ui-payment-seal-main">
      <div class="ui-payment-seal-meta">
        <span class="ui-payment-seal-kicker">{{ title }}</span>
        <strong class="ui-payment-seal-amount ui-tabular-nums">{{ currency }}{{ amount }}</strong>
        <p v-if="subtitle" class="ui-payment-seal-sub">{{ subtitle }}</p>
        <div class="ui-payment-seal-foot">
          <span class="ui-badge" :data-tone="status === 'sealed' ? 'success' : status === 'failed' ? 'danger' : status === 'processing' ? 'accent' : 'neutral'">
            {{ statusText }}
          </span>
          <code v-if="referenceId">{{ referenceId }}</code>
        </div>
      </div>

      <div class="ui-payment-seal-stamp" aria-hidden="true">
        <svg viewBox="0 0 88 88" width="84" height="84">
          <circle class="ui-seal-outer" cx="44" cy="44" r="36" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3" />
          <circle class="ui-seal-inner" cx="44" cy="44" r="28" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path
            v-if="status === 'sealed'"
            class="ui-seal-check"
            d="M32 39.5 40 47.5 56 30.5"
            fill="none"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            v-else-if="status === 'failed'"
            class="ui-seal-check"
            d="M35 30.5 53 48.5M53 30.5 35 48.5"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />
          <text x="44" y="62" text-anchor="middle" font-size="7" font-weight="700" letter-spacing="1.2" fill="currentColor">
            {{ sealLabel }}
          </text>
        </svg>
      </div>
    </div>

    <div v-if="$slots.actions" class="ui-payment-seal-actions">
      <slot name="actions" />
    </div>
  </article>
</template>
