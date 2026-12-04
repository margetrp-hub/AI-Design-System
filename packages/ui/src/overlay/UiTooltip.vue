<script setup lang="ts">
import { computed } from "vue";
import {
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipPortal,
  TooltipContent,
} from "reka-ui";
import { portalThemeProps, useUiTheme } from "../core/theme";
withDefaults(
  defineProps<{
    text: string;
    side?: "top" | "right" | "bottom" | "left";
    delay?: number;
  }>(),
  { side: "top", delay: 350 },
);
const theme = useUiTheme();
const attrs = computed(() => portalThemeProps(theme?.value, "ui-tooltip"));
</script>
<template>
  <TooltipProvider :delay-duration="delay"
    ><TooltipRoot
      ><TooltipTrigger as-child><slot /></TooltipTrigger
      ><TooltipPortal
        ><TooltipContent
          v-bind="attrs"
          :side="side"
          :side-offset="7"
          :collision-padding="12"
          >{{ text }}</TooltipContent
        ></TooltipPortal
      ></TooltipRoot
    ></TooltipProvider
  >
</template>
