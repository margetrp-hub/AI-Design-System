<script lang="ts">
let mountedThemeCount = 0;
</script>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, provide, ref, watch } from "vue";
import type { DesignStyle, FontFamily, Material, Decoration, ButtonFeel, MotionPreset } from "@ai-design-system/tokens";
import { suppressThemeSwitchTransitions } from "@ai-design-system/tokens/appearance-presets";
import {
  themeKey,
  themeAttrs,
  resolveThemePreset,
  type ThemePresetName,
  type Skin,
  type Mode,
  type Density,
  type Palette,
  type UiLocale,
  type TextDirection,
  type PartialUiMessages,
} from "../core/theme";
const props = defineProps<{
  theme?: ThemePresetName;
  skin?: Skin;
  mode?: Mode;
  density?: Density;
  scale?: number;
  palette?: Palette;
  design?: DesignStyle;
  font?: FontFamily;
  headingFont?: FontFamily;
  material?: Material;
  decoration?: Decoration;
  buttonFeel?: ButtonFeel;
  motion?: MotionPreset;
  transparency?: number;
  glassVariant?: 'clear' | 'regular' | 'tinted';
  locale?: UiLocale;
  dir?: TextDirection;
  messages?: PartialUiMessages;
}>();
const rootEl = ref<HTMLElement | null>(null);
const theme = computed(() =>
  resolveThemePreset(props.theme, {
    skin: props.skin,
    mode: props.mode,
    density: props.density,
    scale: props.scale,
    palette: props.palette,
    design: props.design,
    font: props.font,
    headingFont: props.headingFont,
    material: props.material,
    decoration: props.decoration,
    buttonFeel: props.buttonFeel,
    motion: props.motion,
    transparency: props.transparency,
    glassVariant: props.glassVariant,
    locale: props.locale,
    dir: props.dir,
    messages: props.messages,
  }),
);
watch(
  () => [theme.value.mode, theme.value.design, theme.value.palette],
  () => {
    if (rootEl.value) suppressThemeSwitchTransitions(rootEl.value);
  },
  { flush: "sync" },
);
onMounted(() => {
  mountedThemeCount += 1;
  if (mountedThemeCount === 1 && typeof document !== "undefined") {
    document.documentElement.dataset.uiTheme = "true";
  }
});
onUnmounted(() => {
  mountedThemeCount = Math.max(0, mountedThemeCount - 1);
  if (mountedThemeCount === 0 && typeof document !== "undefined") {
    delete document.documentElement.dataset.uiTheme;
  }
});
provide(themeKey, theme);
</script>
<template>
  <div ref="rootEl" class="ui-theme" v-bind="themeAttrs(theme)"><slot /></div>
</template>
