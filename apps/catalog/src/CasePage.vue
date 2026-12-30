<script setup lang="ts">
import { computed } from "vue";
import { type DesignStyle, type Density, type Mode, type Theme } from "@ai-design-system/ui";
import UiDesignCase from "./cases/DesignCase.vue";
import { designCases, type DesignCaseId } from "./cases/design-cases";
import "./cases/design-cases.css";
import "./fonts.css";
import { ensureCatalogFont } from "./font-loader";

const params = new URLSearchParams(location.search);
const requested = params.get("case");
const selected = designCases.find((item) => item.id === requested);
if (selected) {
  document.title = selected.name + " · Craft UI";
  ensureCatalogFont(selected.theme.font);
  ensureCatalogFont(selected.theme.headingFont);
}

const themeOverride = computed<Partial<Theme>>(() => {
  const override: Partial<Theme> = {};
  const d = params.get("design") as DesignStyle | null;
  const m = params.get("mode") as Mode | null;
  const dn = params.get("density") as Density | null;
  if (d) override.design = d;
  if (m === "light" || m === "dark") override.mode = m;
  if (dn === "comfortable" || dn === "compact") override.density = dn;
  return override;
});
</script>
<template>
  <UiDesignCase
    v-if="selected"
    :case-id="selected.id as DesignCaseId"
    :theme="themeOverride"
  />
  <div v-else class="case-route-missing">
    <h1>没有找到这个案例</h1>
    <a href="./#cases">返回案例库</a>
  </div>
</template>
<style>
body {
  margin: 0;
}
.case-route-missing {
  padding: 40px;
  font-family: var(--ui-font-sans, system-ui);
}
.ui-design-case {
  min-height: 100dvh;
}
</style>
