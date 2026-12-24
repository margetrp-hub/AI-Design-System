<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  name: string;
  domain?: string;
  layer?: string;
}>();

type VisualKind =
  | "sankey"
  | "heatmap"
  | "beeswarm"
  | "slope"
  | "bullet"
  | "treemap"
  | "river"
  | "rose"
  | "bento"
  | "spread"
  | "dumbbell"
  | "ring"
  | "waffle"
  | "waterfall"
  | "pipeline"
  | "deck"
  | "triage"
  | "switch"
  | "segmented"
  | "slider"
  | "stepper"
  | "tags"
  | "otp"
  | "carousel"
  | "table"
  | "form"
  | "button"
  | "tabs"
  | "dialog"
  | "command"
  | "agent"
  | "shell"
  | "optical"
  | "motion"
  | "generic";

const kind = computed<VisualKind>(() => {
  const n = props.name;
  if (n === "UiSankeyChart") return "sankey";
  if (n === "UiHeatmapCalendar") return "heatmap";
  if (n === "UiBeeswarmChart") return "beeswarm";
  if (n === "UiSlopeChart") return "slope";
  if (n === "UiBulletChart" || n === "UiBulletBar") return "bullet";
  if (n === "UiTreemapChart") return "treemap";
  if (n === "UiRiverChart" || n === "UiTrendChart" || n === "UiSparkAreaChart") return "river";
  if (n === "UiRoseChart" || n === "UiArcGauge" || n === "UiQuotaGauge") return "rose";
  if (n === "UiLiveSpreadChart") return "spread";
  if (n === "UiTactileDumbbell") return "dumbbell";
  if (n === "UiKineticRing") return "ring";
  if (n === "UiMagneticWaffle") return "waffle";
  if (n === "UiWaterfallBridge" || n === "UiMetricBarChart" || n === "UiProportionBar") return "waterfall";
  if (n === "UiReleasePipelineCard") return "pipeline";
  if (n === "UiStackedDeckCard") return "deck";
  if (n === "UiActionTriageCard") return "triage";
  if (n === "UiMetricBentoCard" || n === "UiCraftCard" || n === "UiBentoGrid" || n === "UiStatCard" || n === "UiRollingNumber") return "bento";
  if (n === "UiSwitch" || n === "UiAutonomySwitch" || n === "UiThemeToggle") return "switch";
  if (n === "UiSegmentedControl" || n === "UiDirectionTabs") return "segmented";
  if (n === "UiSlider" || n === "UiRangeSlider" || n === "UiElasticSlider") return "slider";
  if (n === "UiNumberInput") return "stepper";
  if (n === "UiTagsInput" || n === "UiStackedTags") return "tags";
  if (n === "UiPinInput" || n === "UiVerificationCodeCard") return "otp";
  if (n === "UiCarousel") return "carousel";
  if (/Table|Ledger|Kanban|Data|Metadata|FeatureCompare/.test(n)) return "table";
  if (/Command|Search|Palette/.test(n)) return "command";
  if (/Dialog|Drawer|Popover|Popconfirm|BottomSheet|Modal|Sheet|Tooltip|CoachMark/.test(n)) return "dialog";
  if (/Tabs|Breadcrumbs|Pagination|Accordion|Nav|Sidebar|Menu/.test(n)) return "tabs";
  if (/Button|Switch|Toggle|Slider|Dial|PullCord|Bookmark|Feedback|Confirm/.test(n)) return "button";
  if (/Input|Textarea|Select|Combobox|Checkbox|Radio|Field|Pin|Tags|File|Date|Form|Number/.test(n)) return "form";
  if (/Desktop|AppShell|Shell|Topbar|Pane|SidePanel|Layout|Viewport|Instance|Runtime|Autonomy/.test(n)) return "shell";
  if (/Liquid|Optical|Glass|Lens|Magnetic|Orbital|Gyro|Dither|Glow|Backdrop|Spotlight/.test(n)) return "optical";
  if (/Agent|Ai|Thinking|Approval|Choice|Critique|Generative|Prompt|Stream|Tool|Context|Eval|Ghost|Token/.test(n) || props.layer === "ai") return "agent";
  if (/Morph|Text|Reveal|Scramble|Marquee|Wave|Flip|Sortable|Swipe|Pull|Scroll|Success|Delta|Transition|Motion|Slot|Ticker/.test(n) || props.layer === "effects") return "motion";
  if (props.domain === "forms") return "form";
  if (props.domain === "data") return "table";
  return "generic";
});
</script>

<template>
  <div class="comp-thumb" :data-kind="kind" aria-hidden="true">
    <div class="comp-thumb-grid" />
    <!-- Sankey ribbons -->
    <svg v-if="kind === 'sankey'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <path d="M28 24 C85 24, 95 32, 146 32" stroke="var(--ui-accent)" stroke-opacity="0.45" stroke-width="14" />
      <path d="M28 50 C88 50, 96 86, 146 86" stroke="var(--ui-info, #3b82f6)" stroke-opacity="0.38" stroke-width="11" />
      <path d="M28 92 C85 92, 95 48, 146 48" stroke="var(--ui-success, #16a34a)" stroke-opacity="0.42" stroke-width="10" />
      <path d="M154 36 C182 36, 188 40, 212 40" stroke="var(--ui-accent)" stroke-opacity="0.52" stroke-width="16" />
      <path d="M154 84 C182 84, 188 94, 212 94" stroke="var(--ui-danger, #ef4444)" stroke-opacity="0.46" stroke-width="11" />
      <rect x="20" y="14" width="8" height="46" rx="4" fill="var(--ui-accent)" />
      <rect x="20" y="72" width="8" height="42" rx="4" fill="var(--ui-success, #16a34a)" />
      <rect x="146" y="20" width="8" height="40" rx="4" fill="var(--ui-info, #3b82f6)" />
      <rect x="146" y="70" width="8" height="36" rx="4" fill="var(--ui-warning, #d97706)" />
      <rect x="212" y="24" width="8" height="44" rx="4" fill="var(--ui-accent)" />
      <rect x="212" y="80" width="8" height="30" rx="4" fill="var(--ui-danger, #ef4444)" />
    </svg>

    <!-- Heatmap calendar -->
    <svg v-else-if="kind === 'heatmap'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <g transform="translate(26, 26)">
        <template v-for="col in 11" :key="col">
          <rect
            v-for="row in 5"
            :key="`${col}-${row}`"
            :x="(col - 1) * 17"
            :y="(row - 1) * 16"
            width="13"
            height="12"
            rx="3"
            fill="var(--ui-accent)"
            :fill-opacity="0.12 + (((col * 7 + row * 13) % 5) * 0.2)"
          />
        </template>
      </g>
    </svg>

    <!-- Beeswarm -->
    <svg v-else-if="kind === 'beeswarm'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <line x1="22" y1="98" x2="218" y2="98" stroke="var(--ui-border)" stroke-width="1" />
      <circle cx="48" cy="66" r="6" fill="var(--ui-accent)" fill-opacity="0.7" />
      <circle cx="62" cy="54" r="5" fill="var(--ui-accent)" fill-opacity="0.5" />
      <circle cx="66" cy="74" r="6" fill="var(--ui-accent)" fill-opacity="0.85" />
      <circle cx="96" cy="60" r="7" fill="var(--ui-info, #3b82f6)" fill-opacity="0.78" />
      <circle cx="110" cy="48" r="5.5" fill="var(--ui-info, #3b82f6)" fill-opacity="0.55" />
      <circle cx="116" cy="72" r="6" fill="var(--ui-info, #3b82f6)" fill-opacity="0.65" />
      <circle cx="146" cy="62" r="6.5" fill="var(--ui-success, #16a34a)" fill-opacity="0.78" />
      <circle cx="158" cy="50" r="5" fill="var(--ui-success, #16a34a)" fill-opacity="0.55" />
      <circle cx="196" cy="58" r="7.5" fill="var(--ui-danger, #ef4444)" fill-opacity="0.85" />
    </svg>

    <!-- Slope chart -->
    <svg v-else-if="kind === 'slope'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <line x1="56" y1="22" x2="56" y2="108" stroke="var(--ui-border)" stroke-width="1.5" />
      <line x1="184" y1="22" x2="184" y2="108" stroke="var(--ui-border)" stroke-width="1.5" />
      <line x1="56" y1="76" x2="184" y2="34" stroke="var(--ui-success, #16a34a)" stroke-width="2.5" />
      <line x1="56" y1="54" x2="184" y2="48" stroke="var(--ui-accent)" stroke-width="2.5" />
      <line x1="56" y1="42" x2="184" y2="90" stroke="var(--ui-danger, #ef4444)" stroke-width="2.5" />
      <circle cx="56" cy="76" r="4.5" fill="var(--ui-success, #16a34a)" />
      <circle cx="184" cy="34" r="4.5" fill="var(--ui-success, #16a34a)" />
      <circle cx="56" cy="54" r="4.5" fill="var(--ui-accent)" />
      <circle cx="184" cy="48" r="4.5" fill="var(--ui-accent)" />
      <circle cx="56" cy="42" r="4.5" fill="var(--ui-danger, #ef4444)" />
      <circle cx="184" cy="90" r="4.5" fill="var(--ui-danger, #ef4444)" />
    </svg>

    <!-- Bullet chart -->
    <svg v-else-if="kind === 'bullet'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <g transform="translate(26, 26)">
        <rect x="0" y="0" width="188" height="18" rx="4" fill="var(--ui-border)" fill-opacity="0.45" />
        <rect x="0" y="0" width="132" height="18" rx="4" fill="var(--ui-accent)" fill-opacity="0.22" />
        <rect x="0" y="4" width="146" height="10" rx="3" fill="var(--ui-accent)" />
        <line x1="160" y1="-2" x2="160" y2="20" stroke="var(--ui-text)" stroke-width="2.5" />
      </g>
      <g transform="translate(26, 58)">
        <rect x="0" y="0" width="188" height="18" rx="4" fill="var(--ui-border)" fill-opacity="0.45" />
        <rect x="0" y="4" width="168" height="10" rx="3" fill="var(--ui-success, #16a34a)" />
        <line x1="154" y1="-2" x2="154" y2="20" stroke="var(--ui-text)" stroke-width="2.5" />
      </g>
      <g transform="translate(26, 90)">
        <rect x="0" y="0" width="188" height="18" rx="4" fill="var(--ui-border)" fill-opacity="0.45" />
        <rect x="0" y="4" width="108" height="10" rx="3" fill="var(--ui-warning, #d97706)" />
        <line x1="142" y1="-2" x2="142" y2="20" stroke="var(--ui-text)" stroke-width="2.5" />
      </g>
    </svg>

    <!-- Treemap -->
    <svg v-else-if="kind === 'treemap'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="24" y="20" width="102" height="90" rx="6" fill="var(--ui-accent)" fill-opacity="0.82" />
      <rect x="132" y="20" width="84" height="48" rx="6" fill="var(--ui-info, #3b82f6)" fill-opacity="0.65" />
      <rect x="132" y="74" width="46" height="36" rx="6" fill="var(--ui-success, #16a34a)" fill-opacity="0.65" />
      <rect x="184" y="74" width="32" height="36" rx="6" fill="var(--ui-warning, #d97706)" fill-opacity="0.65" />
    </svg>

    <!-- River / Trend -->
    <svg v-else-if="kind === 'river' || kind === 'spread'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <path d="M18 96 C60 88, 92 48, 134 54 C172 59, 194 34, 222 30 L222 108 L18 108 Z" fill="var(--ui-accent)" fill-opacity="0.18" />
      <path d="M18 82 C60 74, 92 38, 134 44 C172 49, 194 26, 222 22" stroke="var(--ui-accent)" stroke-width="2.5" stroke-linecap="round" />
      <path d="M18 96 C62 92, 98 68, 136 74 C172 79, 196 58, 222 52" stroke="var(--ui-success, #16a34a)" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round" />
      <circle cx="134" cy="44" r="4" fill="var(--ui-accent)" />
    </svg>

    <!-- Rose / Ring / Gauge -->
    <svg v-else-if="kind === 'rose' || kind === 'ring'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <circle cx="120" cy="65" r="42" stroke="var(--ui-border)" stroke-width="10" stroke-opacity="0.4" />
      <circle cx="120" cy="65" r="42" stroke="var(--ui-accent)" stroke-width="10" stroke-dasharray="120 264" stroke-linecap="round" transform="rotate(-90 120 65)" />
      <circle cx="120" cy="65" r="42" stroke="var(--ui-success, #16a34a)" stroke-width="10" stroke-dasharray="72 264" stroke-dashoffset="-132" stroke-linecap="round" transform="rotate(-90 120 65)" />
      <circle cx="120" cy="65" r="22" fill="var(--ui-surface)" stroke="var(--ui-border)" stroke-width="1" />
    </svg>

    <!-- Dumbbell -->
    <svg v-else-if="kind === 'dumbbell'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <g transform="translate(26, 30)">
        <line x1="48" y1="8" x2="162" y2="8" stroke="var(--ui-accent)" stroke-width="4" stroke-linecap="round" />
        <circle cx="48" cy="8" r="6" fill="var(--ui-surface)" stroke="var(--ui-muted)" stroke-width="2.5" />
        <circle cx="162" cy="8" r="6" fill="var(--ui-accent)" />
      </g>
      <g transform="translate(26, 60)">
        <line x1="64" y1="8" x2="140" y2="8" stroke="var(--ui-success, #16a34a)" stroke-width="4" stroke-linecap="round" />
        <circle cx="64" cy="8" r="6" fill="var(--ui-surface)" stroke="var(--ui-muted)" stroke-width="2.5" />
        <circle cx="140" cy="8" r="6" fill="var(--ui-success, #16a34a)" />
      </g>
      <g transform="translate(26, 90)">
        <line x1="58" y1="8" x2="122" y2="8" stroke="var(--ui-danger, #ef4444)" stroke-width="4" stroke-linecap="round" />
        <circle cx="122" cy="8" r="6" fill="var(--ui-surface)" stroke="var(--ui-muted)" stroke-width="2.5" />
        <circle cx="58" cy="8" r="6" fill="var(--ui-danger, #ef4444)" />
      </g>
    </svg>

    <!-- Waffle -->
    <svg v-else-if="kind === 'waffle'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <g transform="translate(52, 22)">
        <template v-for="col in 10" :key="col">
          <rect
            v-for="row in 6"
            :key="`${col}-${row}`"
            :x="(col - 1) * 14"
            :y="(row - 1) * 14"
            width="10"
            height="10"
            rx="2.5"
            :fill="col <= 7 ? 'var(--ui-accent)' : col <= 9 ? 'var(--ui-success, #16a34a)' : 'var(--ui-warning, #d97706)'"
            :fill-opacity="col <= 7 ? 0.85 : 0.65"
          />
        </template>
      </g>
    </svg>

    <!-- Waterfall / Bar -->
    <svg v-else-if="kind === 'waterfall'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="28" y="28" width="32" height="74" rx="5" fill="var(--ui-accent)" fill-opacity="0.88" />
      <rect x="78" y="28" width="32" height="32" rx="5" fill="var(--ui-danger, #ef4444)" fill-opacity="0.72" />
      <rect x="128" y="60" width="32" height="18" rx="5" fill="var(--ui-warning, #d97706)" fill-opacity="0.72" />
      <rect x="178" y="78" width="32" height="24" rx="5" fill="var(--ui-success, #16a34a)" fill-opacity="0.88" />
      <line x1="60" y1="28" x2="78" y2="28" stroke="var(--ui-border)" stroke-dasharray="3 2" />
      <line x1="110" y1="60" x2="128" y2="60" stroke="var(--ui-border)" stroke-dasharray="3 2" />
      <line x1="160" y1="78" x2="178" y2="78" stroke="var(--ui-border)" stroke-dasharray="3 2" />
    </svg>

    <!-- Release Pipeline -->
    <svg v-else-if="kind === 'pipeline'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <line x1="48" y1="54" x2="192" y2="54" stroke="var(--ui-border)" stroke-width="2" />
      <line x1="48" y1="54" x2="120" y2="54" stroke="var(--ui-success, #16a34a)" stroke-width="2.5" />
      <circle cx="48" cy="54" r="11" fill="var(--ui-success, #16a34a)" />
      <circle cx="120" cy="54" r="11" fill="var(--ui-accent)" />
      <circle cx="192" cy="54" r="11" fill="var(--ui-surface)" stroke="var(--ui-border)" stroke-width="2" />
      <rect x="30" y="82" width="180" height="22" rx="6" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="42" y="90" width="54" height="6" rx="3" fill="var(--ui-accent)" fill-opacity="0.55" />
      <rect x="108" y="90" width="84" height="6" rx="3" fill="var(--ui-border)" />
    </svg>

    <!-- Bento / Kinetic Card -->
    <svg v-else-if="kind === 'bento' || kind === 'deck' || kind === 'triage'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="22" y="20" width="196" height="90" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="36" y="34" width="52" height="7" rx="3.5" fill="var(--ui-muted)" fill-opacity="0.45" />
      <rect x="36" y="48" width="86" height="16" rx="4" fill="var(--ui-text)" fill-opacity="0.82" />
      <rect x="158" y="34" width="44" height="16" rx="8" fill="var(--ui-success, #16a34a)" fill-opacity="0.2" />
      <path d="M36 94 L68 84 L96 89 L132 72 L166 78 L202 64" stroke="var(--ui-accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

    <!-- Toggle Switch -->
    <svg v-else-if="kind === 'switch'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="64" y="34" width="112" height="62" rx="31" fill="var(--ui-accent)" />
      <rect x="65" y="35" width="110" height="60" rx="30" stroke="var(--ui-surface)" stroke-opacity="0.22" stroke-width="1.5" />
      <line x1="94" y1="53" x2="94" y2="77" stroke="var(--ui-surface)" stroke-opacity="0.82" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="145" cy="65" r="24" fill="var(--ui-surface)" />
      <circle cx="145" cy="65" r="23" stroke="var(--ui-border)" stroke-opacity="0.35" stroke-width="1" />
    </svg>

    <!-- Segmented Control -->
    <svg v-else-if="kind === 'segmented'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="20" y="42" width="200" height="46" rx="13" fill="var(--ui-soft)" stroke="var(--ui-border)" stroke-width="1.2" />
      <rect x="25" y="47" width="64" height="36" rx="9" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="41" y="62" width="32" height="6" rx="3" fill="var(--ui-text)" fill-opacity="0.86" />
      <rect x="104" y="62" width="32" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.55" />
      <line x1="154" y1="56" x2="154" y2="74" stroke="var(--ui-border)" stroke-width="1.2" />
      <rect x="168" y="62" width="32" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.55" />
    </svg>

    <!-- Tactile Range Slider -->
    <svg v-else-if="kind === 'slider'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="52" y="24" width="34" height="20" rx="6" fill="var(--ui-text)" />
      <rect x="61" y="32" width="16" height="4" rx="2" fill="var(--ui-surface)" />
      <rect x="150" y="24" width="34" height="20" rx="6" fill="var(--ui-text)" />
      <rect x="159" y="32" width="16" height="4" rx="2" fill="var(--ui-surface)" />
      <rect x="26" y="60" width="188" height="8" rx="4" fill="var(--ui-border)" fill-opacity="0.55" />
      <rect x="69" y="60" width="98" height="8" rx="4" fill="var(--ui-accent)" />
      <circle cx="69" cy="64" r="11" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-width="2.2" />
      <circle cx="69" cy="64" r="3" fill="var(--ui-accent)" />
      <circle cx="167" cy="64" r="11" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-width="2.2" />
      <circle cx="167" cy="64" r="3" fill="var(--ui-accent)" />
      <g transform="translate(30, 84)">
        <rect v-for="t in 13" :key="t" :x="(t - 1) * 15" y="0" width="2" :height="t % 3 === 1 ? 11 : 6" rx="1" :fill="t >= 4 && t <= 10 ? 'var(--ui-accent)' : 'var(--ui-muted)'" :fill-opacity="t >= 4 && t <= 10 ? 0.9 : 0.4" />
      </g>
    </svg>

    <!-- Elastic Stepper -->
    <svg v-else-if="kind === 'stepper'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="34" y="40" width="172" height="50" rx="13" fill="var(--ui-soft)" stroke="var(--ui-border)" stroke-width="1.2" />
      <rect x="40" y="46" width="38" height="38" rx="9" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <line x1="53" y1="65" x2="65" y2="65" stroke="var(--ui-text)" stroke-width="2.2" stroke-linecap="round" />
      <rect x="162" y="46" width="38" height="38" rx="9" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-opacity="0.65" />
      <line x1="175" y1="65" x2="187" y2="65" stroke="var(--ui-accent)" stroke-width="2.2" stroke-linecap="round" />
      <line x1="181" y1="59" x2="181" y2="71" stroke="var(--ui-accent)" stroke-width="2.2" stroke-linecap="round" />
      <text x="120" y="72" text-anchor="middle" font-size="22" font-weight="650" fill="var(--ui-text)" font-family="ui-monospace, monospace">24</text>
    </svg>

    <!-- Tag Input -->
    <svg v-else-if="kind === 'tags'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="22" y="34" width="196" height="62" rx="12" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-width="1.4" />
      <rect x="32" y="46" width="54" height="24" rx="7" fill="var(--ui-accent)" fill-opacity="0.16" stroke="var(--ui-accent)" stroke-opacity="0.4" />
      <rect x="41" y="55" width="24" height="6" rx="3" fill="var(--ui-accent)" />
      <circle cx="76" cy="58" r="5" fill="var(--ui-accent)" fill-opacity="0.22" />
      <rect x="92" y="46" width="60" height="24" rx="7" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="101" y="55" width="30" height="6" rx="3" fill="var(--ui-text)" fill-opacity="0.72" />
      <circle cx="142" cy="58" r="5" fill="var(--ui-muted)" fill-opacity="0.22" />
      <rect x="160" y="52" width="2" height="14" rx="1" fill="var(--ui-accent)" />
    </svg>

    <!-- OTP Pin Input -->
    <svg v-else-if="kind === 'otp'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="18" y="42" width="28" height="46" rx="8" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-opacity="0.55" stroke-width="1.4" />
      <rect x="52" y="42" width="28" height="46" rx="8" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-opacity="0.55" stroke-width="1.4" />
      <rect x="86" y="42" width="28" height="46" rx="8" fill="var(--ui-surface)" stroke="var(--ui-accent)" stroke-width="1.8" />
      <line x1="119" y1="65" x2="127" y2="65" stroke="var(--ui-muted)" stroke-width="2" stroke-linecap="round" />
      <rect x="132" y="42" width="28" height="46" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="166" y="42" width="28" height="46" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="200" y="42" width="24" height="46" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <text x="32" y="72" text-anchor="middle" font-size="18" font-weight="650" fill="var(--ui-text)" font-family="ui-monospace, monospace">4</text>
      <text x="66" y="72" text-anchor="middle" font-size="18" font-weight="650" fill="var(--ui-text)" font-family="ui-monospace, monospace">8</text>
      <rect x="94" y="78" width="12" height="2.2" rx="1.1" fill="var(--ui-accent)" />
    </svg>

    <!-- Carousel -->
    <svg v-else-if="kind === 'carousel'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="24" y="18" width="192" height="82" rx="12" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="32" y="26" width="176" height="66" rx="8" fill="var(--ui-accent)" fill-opacity="0.16" />
      <circle cx="44" cy="59" r="10" fill="var(--ui-surface)" fill-opacity="0.88" stroke="var(--ui-border)" />
      <path d="M46 55 42 59 46 63" stroke="var(--ui-text)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="196" cy="59" r="10" fill="var(--ui-surface)" fill-opacity="0.88" stroke="var(--ui-border)" />
      <path d="M194 55 198 59 194 63" stroke="var(--ui-text)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="96" y="108" width="22" height="6" rx="3" fill="var(--ui-accent)" />
      <circle cx="126" cy="111" r="3" fill="var(--ui-muted)" fill-opacity="0.45" />
      <circle cx="138" cy="111" r="3" fill="var(--ui-muted)" fill-opacity="0.45" />
    </svg>

    <!-- Table / Data -->
    <svg v-else-if="kind === 'table'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="22" y="20" width="196" height="90" rx="8" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="22" y="20" width="196" height="22" rx="8" fill="var(--ui-soft)" />
      <line x1="22" y1="64" x2="218" y2="64" stroke="var(--ui-border)" stroke-opacity="0.7" />
      <line x1="22" y1="86" x2="218" y2="86" stroke="var(--ui-border)" stroke-opacity="0.7" />
      <rect x="34" y="28" width="40" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.5" />
      <rect x="96" y="28" width="32" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.5" />
      <rect x="166" y="28" width="36" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.5" />
      <rect x="34" y="49" width="52" height="7" rx="3.5" fill="var(--ui-text)" fill-opacity="0.7" />
      <rect x="166" y="48" width="34" height="10" rx="5" fill="var(--ui-accent)" fill-opacity="0.24" />
      <rect x="34" y="72" width="64" height="7" rx="3.5" fill="var(--ui-text)" fill-opacity="0.55" />
      <rect x="34" y="94" width="46" height="7" rx="3.5" fill="var(--ui-text)" fill-opacity="0.55" />
    </svg>

    <!-- Form / Input -->
    <svg v-else-if="kind === 'form'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="30" y="24" width="180" height="82" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="44" y="36" width="46" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.55" />
      <rect x="44" y="48" width="152" height="22" rx="6" fill="var(--ui-soft)" stroke="var(--ui-accent)" stroke-width="1.5" />
      <rect x="54" y="56" width="62" height="6" rx="3" fill="var(--ui-text)" fill-opacity="0.65" />
      <rect x="44" y="79" width="76" height="16" rx="6" fill="var(--ui-accent)" />
      <rect x="128" y="79" width="68" height="16" rx="6" fill="var(--ui-soft)" stroke="var(--ui-border)" />
    </svg>

    <!-- Button / Control -->
    <svg v-else-if="kind === 'button'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="34" y="46" width="84" height="36" rx="10" fill="var(--ui-accent)" />
      <rect x="52" y="61" width="48" height="6" rx="3" fill="var(--ui-surface)" fill-opacity="0.92" />
      <rect x="130" y="46" width="76" height="36" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" stroke-width="1.5" />
      <rect x="148" y="61" width="40" height="6" rx="3" fill="var(--ui-text)" fill-opacity="0.65" />
    </svg>

    <!-- Command / Search -->
    <svg v-else-if="kind === 'command'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="30" y="20" width="180" height="90" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="42" y="30" width="156" height="20" rx="6" fill="var(--ui-soft)" />
      <circle cx="53" cy="40" r="4" stroke="var(--ui-muted)" stroke-width="1.5" />
      <rect x="64" y="37" width="68" height="6" rx="3" fill="var(--ui-text)" fill-opacity="0.6" />
      <rect x="172" y="34" width="20" height="12" rx="3" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="42" y="58" width="156" height="18" rx="5" fill="var(--ui-accent)" fill-opacity="0.16" />
      <rect x="52" y="64" width="82" height="6" rx="3" fill="var(--ui-accent)" />
      <rect x="52" y="86" width="66" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.45" />
    </svg>

    <!-- Dialog / Overlay -->
    <svg v-else-if="kind === 'dialog'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="20" y="18" width="200" height="94" rx="10" fill="var(--ui-soft)" fill-opacity="0.65" />
      <rect x="48" y="28" width="144" height="74" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="62" y="40" width="68" height="8" rx="4" fill="var(--ui-text)" fill-opacity="0.8" />
      <rect x="62" y="56" width="114" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.45" />
      <rect x="62" y="67" width="90" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.35" />
      <rect x="134" y="80" width="44" height="14" rx="5" fill="var(--ui-accent)" />
    </svg>

    <!-- Tabs / Navigation -->
    <svg v-else-if="kind === 'tabs'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="26" y="34" width="188" height="24" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="30" y="38" width="58" height="16" rx="6" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="42" y="44" width="34" height="4" rx="2" fill="var(--ui-accent)" />
      <rect x="102" y="44" width="34" height="4" rx="2" fill="var(--ui-muted)" fill-opacity="0.55" />
      <rect x="160" y="44" width="34" height="4" rx="2" fill="var(--ui-muted)" fill-opacity="0.55" />
      <rect x="26" y="68" width="188" height="32" rx="8" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="40" y="80" width="108" height="7" rx="3.5" fill="var(--ui-muted)" fill-opacity="0.4" />
    </svg>

    <!-- Shell / Desktop Islands -->
    <svg v-else-if="kind === 'shell'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="22" y="18" width="44" height="94" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="72" y="18" width="146" height="20" rx="7" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="72" y="44" width="96" height="68" rx="8" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="174" y="44" width="44" height="68" rx="8" fill="var(--ui-soft)" stroke="var(--ui-border)" />
      <rect x="30" y="30" width="28" height="6" rx="3" fill="var(--ui-accent)" />
      <rect x="30" y="44" width="24" height="5" rx="2.5" fill="var(--ui-muted)" fill-opacity="0.5" />
      <rect x="30" y="56" width="28" height="5" rx="2.5" fill="var(--ui-muted)" fill-opacity="0.4" />
    </svg>

    <!-- AI & Agent -->
    <svg v-else-if="kind === 'agent'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="26" y="22" width="128" height="34" rx="9" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <circle cx="42" cy="39" r="6" fill="var(--ui-accent)" />
      <rect x="56" y="34" width="76" height="5" rx="2.5" fill="var(--ui-text)" fill-opacity="0.7" />
      <rect x="56" y="43" width="52" height="4" rx="2" fill="var(--ui-muted)" fill-opacity="0.45" />
      <rect x="86" y="66" width="128" height="40" rx="9" fill="var(--ui-accent)" fill-opacity="0.14" stroke="var(--ui-accent)" stroke-opacity="0.4" />
      <rect x="100" y="78" width="92" height="5" rx="2.5" fill="var(--ui-accent)" />
      <rect x="100" y="88" width="64" height="5" rx="2.5" fill="var(--ui-accent)" fill-opacity="0.55" />
    </svg>

    <!-- Optical / Effects -->
    <svg v-else-if="kind === 'optical'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <circle cx="96" cy="65" r="34" fill="var(--ui-accent)" fill-opacity="0.22" />
      <circle cx="144" cy="65" r="28" fill="var(--ui-info, #3b82f6)" fill-opacity="0.22" />
      <rect x="54" y="42" width="132" height="46" rx="14" fill="var(--ui-surface)" fill-opacity="0.75" stroke="var(--ui-border)" stroke-width="1.5" />
      <circle cx="84" cy="65" r="8" fill="var(--ui-accent)" />
      <circle cx="120" cy="65" r="8" fill="var(--ui-info, #3b82f6)" fill-opacity="0.7" />
      <circle cx="156" cy="65" r="8" fill="var(--ui-success, #16a34a)" fill-opacity="0.7" />
    </svg>

    <!-- Motion / Micro-interaction -->
    <svg v-else-if="kind === 'motion'" class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="34" y="46" width="44" height="38" rx="8" fill="var(--ui-border)" fill-opacity="0.4" />
      <rect x="92" y="40" width="54" height="50" rx="9" fill="var(--ui-accent)" fill-opacity="0.28" stroke="var(--ui-accent)" stroke-opacity="0.5" />
      <rect x="158" y="34" width="52" height="62" rx="10" fill="var(--ui-accent)" />
      <path d="M58 65 H86 M148 65 H154" stroke="var(--ui-accent)" stroke-width="2" stroke-linecap="round" />
    </svg>

    <!-- Generic crisp UI component block -->
    <svg v-else class="comp-thumb-svg" viewBox="0 0 240 130" fill="none">
      <rect x="28" y="24" width="184" height="82" rx="10" fill="var(--ui-surface)" stroke="var(--ui-border)" />
      <rect x="44" y="40" width="76" height="8" rx="4" fill="var(--ui-text)" fill-opacity="0.75" />
      <rect x="44" y="56" width="142" height="6" rx="3" fill="var(--ui-muted)" fill-opacity="0.4" />
      <rect x="44" y="74" width="52" height="16" rx="5" fill="var(--ui-accent)" />
      <rect x="104" y="74" width="52" height="16" rx="5" fill="var(--ui-soft)" stroke="var(--ui-border)" />
    </svg>
  </div>
</template>
