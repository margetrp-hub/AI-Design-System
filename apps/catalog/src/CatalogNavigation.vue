<script setup lang="ts">
import { ref, useId, watch, type Component } from "vue";
import { ChevronDown } from "@lucide/vue";
import { groups, navigationTiers, type NavigationHubItem, type NavigationTier } from "./library";

const props = defineProps<{
  active: string;
  icons: Record<string, Component>;
  colors: Record<string, string>;
}>();

const emit = defineEmits<{
  navigate: [view?: string];
}>();

const install = groups.find((group) => group.id === "install")!;
const navId = useId();

function initialExpanded(): Set<string> {
  const open = new Set<string>();
  for (const tier of navigationTiers) {
    if (tier.defaultExpanded || tier.hubs.some((h) => h.ids.includes(props.active))) {
      open.add(tier.label);
    }
  }
  return open;
}

const expanded = ref<Set<string>>(initialExpanded());

watch(
  () => props.active,
  (active) => {
    const tier = navigationTiers.find((t) =>
      t.hubs.some((h) => h.ids.includes(active)),
    );
    if (tier) expanded.value.add(tier.label);
  },
);

function toggle(label: string) {
  const next = new Set(expanded.value);
  if (next.has(label)) next.delete(label);
  else next.add(label);
  expanded.value = next;
}

function tierIncludesActive(tier: NavigationTier): boolean {
  return tier.hubs.some((h) => h.ids.includes(props.active));
}

function hubHref(hub: NavigationHubItem): string {
  return "#" + hub.primaryId;
}

function handleHubClick(event: MouseEvent, targetId: string) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  emit("navigate", targetId);
}
</script>

<template>
  <nav class="catalog-navigation" aria-label="组件库导航">
    <div class="catalog-nav-scroll">
      <div
        v-for="(tier, index) in navigationTiers"
        :key="tier.id"
        class="catalog-nav-group"
        :data-tier="tier.id"
        role="group"
        :aria-label="tier.label"
      >
        <h2>
          <button
            type="button"
            class="catalog-group-toggle"
            :aria-expanded="expanded.has(tier.label)"
            :aria-controls="navId + '-group-' + index"
            :data-active="tierIncludesActive(tier) ? 'true' : undefined"
            @click="toggle(tier.label)"
          >
            <span>{{ tier.label }}</span>
            <small
              v-if="tierIncludesActive(tier) && !expanded.has(tier.label)"
            >当前</small>
            <span
              v-else
              class="catalog-group-count"
              aria-hidden="true"
            >{{ tier.hubs.length }}</span>
            <ChevronDown aria-hidden="true" />
          </button>
        </h2>
        <div
          :id="navId + '-group-' + index"
          v-show="expanded.has(tier.label)"
          class="catalog-nav-links"
        >
          <a
            v-for="hub in tier.hubs"
            :key="hub.id"
            :href="hubHref(hub)"
            class="catalog-nav-item"
            :aria-current="hub.ids.includes(active) ? 'page' : undefined"
            :data-active="hub.ids.includes(active) ? 'true' : undefined"
            @click="handleHubClick($event, hub.primaryId)"
          >
            <component
              :is="icons[hub.primaryId]"
              aria-hidden="true"
            />
            <span>{{ hub.label }}</span>
            <small
              v-if="hub.badge"
              class="catalog-nav-badge"
              aria-hidden="true"
            >{{ hub.badge }}</small>
            <small
              v-else-if="hub.ids.length > 1"
              class="catalog-nav-subcount"
              aria-hidden="true"
            >{{ hub.ids.length }}</small>
          </a>
        </div>
      </div>
    </div>
    <div class="catalog-nav-footer">
      <a
        :href="'#' + install.id"
        class="catalog-nav-item"
        :aria-current="active === install.id ? 'page' : undefined"
        :data-active="active === install.id ? 'true' : undefined"
        @click="handleHubClick($event, install.id)"
      >
        <component :is="icons.install" aria-hidden="true" />
        <span>{{ install.label }}</span>
      </a>
      <p>Vue 3 · React 19 · MCP &amp; Skill</p>
    </div>
  </nav>
</template>
