<script setup lang="ts">
export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

withDefaults(
  defineProps<{
    brand: string;
    description?: string;
    columns?: FooterColumn[];
    legal?: FooterLink[];
    copyright?: string;
    wordmark?: string;
    variant?: "columns" | "minimal" | "wordmark";
    label?: string;
  }>(),
  {
    columns: () => [],
    legal: () => [],
    variant: "columns",
    label: "站点页脚",
  },
);
</script>

<template>
  <footer class="ui-site-footer" :data-variant="variant" :aria-label="label">
    <div class="ui-site-footer-main">
      <div class="ui-site-footer-brand">
        <slot name="brand">
          <strong class="ui-site-footer-name">{{ brand }}</strong>
        </slot>
        <p v-if="description" class="ui-site-footer-desc">{{ description }}</p>
        <div v-if="$slots.subscribe" class="ui-site-footer-subscribe">
          <slot name="subscribe" />
        </div>
      </div>
      <div v-if="columns.length" class="ui-site-footer-columns">
        <nav
          v-for="col in columns"
          :key="col.title"
          class="ui-site-footer-col"
          :aria-label="col.title"
        >
          <h3 class="ui-site-footer-col-title">{{ col.title }}</h3>
          <ul>
            <li v-for="link in col.links" :key="link.href + link.label">
              <a
                :href="link.href"
                :target="link.external ? '_blank' : undefined"
                :rel="link.external ? 'noopener noreferrer' : undefined"
              >
                {{ link.label }}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <div v-if="copyright || legal.length || $slots.bottom" class="ui-site-footer-bottom">
      <div class="ui-site-footer-legal">
        <p v-if="copyright" class="ui-site-footer-copy">{{ copyright }}</p>
        <ul v-if="legal.length" class="ui-site-footer-legal-links">
          <li v-for="item in legal" :key="item.href + item.label">
            <a
              :href="item.href"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
            >
              {{ item.label }}
            </a>
          </li>
        </ul>
      </div>
      <div v-if="$slots.bottom" class="ui-site-footer-bottom-slot">
        <slot name="bottom" />
      </div>
    </div>
    <div v-if="wordmark" class="ui-site-footer-wordmark" aria-hidden="true">
      {{ wordmark }}
    </div>
  </footer>
</template>
