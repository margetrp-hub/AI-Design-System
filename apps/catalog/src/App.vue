<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  onUnmounted,
  provide,
  ref,
  watch,
} from "vue";
import {
  createScrollRestoration,
  enableAutoHideScrollbars,
  startSafeViewTransition,
} from "@ai-design-system/effects";
import { prefetchCatalogIndex } from "./GlobalCommandPalette.vue";
import {
  UiTheme,
  UiButton,
  UiBadge,
  UiPopover,
  UiSwitch,
  UiTable,
  UiBreadcrumbs,
  UiTooltip,
  UiDrawer,
  UiTabs,
  UiAppearancePicker,
  UiToastProvider,
  DEFAULT_BUNDLES,
  THEME_PACKS,
  type AppearanceBundleOption,
  type ButtonFeel,
  type Decoration,
  type Material,
  type MotionPreset,
  type Skin,
  type Palette,
  type Mode,
  type Density,
  type FontFamily,
  type Theme,
  type DesignStyle,
  type ThemePackName,
  designRecipes,
  parseDesignRecipe,
} from "@ai-design-system/ui";
import { THEME_PRESETS, type ThemePresetName } from "../../../packages/ui/src/core/theme";
import {
  ArrowUpRight,
  Moon,
  Sun,
  Layers,
  Component,
  TextCursorInput,
  ListFilter,
  PanelRight,
  Bell,
  Table2,
  Code2,
  Waves,
  SlidersHorizontal,
  Menu,
  Palette as PaletteIcon,
  Sparkles,
  Bot,
  MessageSquare,
  Terminal,
  LayoutPanelTop,
  Briefcase,
  Cpu,
  Wand2,
  Aperture,
  ArrowUp,
  Search,
} from "@lucide/vue";

const ComponentExamples = defineAsyncComponent(
  () => import("./ComponentExamples.vue"),
);
const ColorExamples = defineAsyncComponent(() => import("./ColorExamples.vue"));
const MotionExamples = defineAsyncComponent(
  () => import("./MotionExamples.vue"),
);
const DesignComposer = defineAsyncComponent(
  () => import("./DesignComposer.vue"),
);
const AssetExamples = defineAsyncComponent(() => import("./AssetExamples.vue"));
const AiExamples = defineAsyncComponent(() => import("./AiExamples.vue"));
const AgentExamples = defineAsyncComponent(
  () => import("./AgentExamples.vue"),
);
const CraftPrimitivesExamples = defineAsyncComponent(
  () => import("./examples/CraftPrimitivesExamples.vue"),
);
const OpticalExamples = defineAsyncComponent(
  () => import("./examples/OpticalExamples.vue"),
);
const TaskLogExamples = defineAsyncComponent(
  () => import("./TaskLogExamples.vue"),
);
const CaseExamples = defineAsyncComponent(() => import("./CaseExamples.vue"));
import "./assets.css";
const StudioExamples = defineAsyncComponent(
  () => import("./StudioExamples.vue"),
);
import DemoCard from "./DemoCard.vue";
import CatalogNavigation from "./CatalogNavigation.vue";
import GlobalCommandPalette from "./GlobalCommandPalette.vue";
const InstallGuide = defineAsyncComponent(() => import("./InstallGuide.vue"));
const AppearanceExamples = defineAsyncComponent(
  () => import("./examples/AppearanceExamples.vue"),
);
import { components, palettes, groups, navigationTiers, skins } from "./library";
import release from "../../../package.json";
import { catalogCounts } from "./catalog-meta";

const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
const nonDefaultPalettes = computed(() =>
  palettes.filter((p) => p.value !== "default"),
);

const initialView = () => {
  const path = location.hash.slice(1).split(/[/?]/)[0];
  return groups.some((g) => g.id === path) ? path : "overview";
};
const initialDemoTarget = () => {
  const qs = location.hash.split("?")[1] || "";
  return new URLSearchParams(qs).get("demo") || "";
};
const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

const globalToast = ref<InstanceType<typeof UiToastProvider> | null>(null);
const commandOpen = ref(false);
const navigationOpen = ref(false);
const apiDrawerOpen = ref(false);
const themesTab = ref<"semantic" | "palettes" | "all">("semantic");
const showBackToTop = ref(false);
const readProgress = ref(0);
const avoidInspectorOverlap = ref(false);

function focusMain() {
  document.getElementById("main-content")?.focus();
}

const view = ref(initialView()),
  skin = ref<Skin>("console"),
  palette = ref<Palette>("default"),
  mode = ref<Mode>("light"),
  density = ref<Density>("comfortable"),
  fontSize = ref<number>(16),
  enabled = ref(true),
  activePackId = ref<string>("");

const fontScale = computed(() => Number((fontSize.value / 16).toFixed(4)));
const scale = computed<string>({
  get: () => {
    if (fontSize.value === 16) return "1";
    if (fontSize.value === 18) return "1.1";
    if (fontSize.value >= 19) return "1.2";
    return String(Number((fontSize.value / 16).toFixed(4)));
  },
  set: (val: string) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return;
    const px = n >= 1.18 ? 19 : n <= 2 ? Math.round(n * 16) : Math.round(n);
    fontSize.value = Math.max(13, Math.min(19, px));
  },
});

const appearance = ref<Partial<Theme>>({
  design: "base",
  font: "geist",
  headingFont: "geist",
  glassVariant: "regular",
});

function runSmoothThemeCommit(mutate: () => void) {
  if (typeof document === "undefined") {
    mutate();
    return;
  }
  const root = document.documentElement;
  root.dataset.uiThemeSwitching = "true";
  mutate();
  void nextTick(() => {
    void root.offsetHeight;
    requestAnimationFrame(() => {
      delete root.dataset.uiThemeSwitching;
    });
  });
}
const DESIGN_TO_PRESET: Record<DesignStyle, ThemePresetName> = {
  base: "clarity",
  ios: "liquid",
  glass: "frost",
  material: "tonal",
  geist: "ink",
  carbon: "grid",
  atelier: "atelier",
  astryx: "paper",
  brutal: "pop",
  nexus: "nexus",
  bento: "bento",
  obsidian: "obsidian",
};

function commitVisualPreset(value: DesignStyle) {
  const presetName = DESIGN_TO_PRESET[value];
  const preset = THEME_PRESETS[presetName];
  const recipe = designRecipes.find((r) => r.theme.design === value);
  const resolved = preset ?? recipe?.theme;
  if (!resolved) return;
  activePackId.value = presetName === "clarity" ? "ink" : presetName;
  palette.value = (resolved.palette ?? "default") as Palette;
  if (resolved.mode) mode.value = resolved.mode;
  const {
    skin: _,
    palette: __,
    mode: ___,
    density: ____,
    scale: _____,
    ...visual
  } = resolved as Theme;
  appearance.value = { ...visual, design: value };
}

const visualLanguage = computed({
  get: () => appearance.value.design ?? "base",
  set: (value: DesignStyle) => {
    runSmoothThemeCommit(() => {
      commitVisualPreset(value);
    });
  },
});

function applyThemePack(packId: ThemePackName) {
  const pack = THEME_PACKS[packId];
  if (!pack) return;
  runSmoothThemeCommit(() => {
    activePackId.value = pack.id;
    palette.value = pack.palette as Palette;
    mode.value = pack.mode as Mode;
    appearance.value = {
      design: pack.design as DesignStyle,
      material: pack.material as Material,
      glassVariant: pack.glassVariant,
      ...(pack.transparency !== undefined ? { transparency: pack.transparency } : {}),
      decoration: pack.decoration as Decoration,
      font: pack.font as FontFamily,
      headingFont: pack.headingFont as FontFamily,
      buttonFeel: pack.buttonFeel as ButtonFeel,
      motion: pack.motion as MotionPreset,
    };
  });
}

provide("activeVisualLanguage", visualLanguage);
provide("activeThemePack", activePackId);
provide("activeThemeMode", mode);
provide("applyVisualLanguage", (design: DesignStyle) => {
  visualLanguage.value = design;
});
provide("applyThemePack", applyThemePack);
provide("openCommandPalette", () => {
  commandOpen.value = true;
});

const respectSystemReduce = ref(false);
const forceGlassPreview = computed(
  () =>
    view.value !== "compose" &&
    (appearance.value.design === "ios" ||
      appearance.value.design === "glass" ||
      appearance.value.material === "liquid") &&
    !respectSystemReduce.value,
);

const topbarPickerOpen = ref(false);
const topbarBundles = DEFAULT_BUNDLES;
const pickerFont = computed<string>({
  get: () => {
    const hFont = appearance.value.headingFont;
    const bFont = appearance.value.font;
    if (
      hFont === "noto-serif" ||
      hFont === "fraunces" ||
      hFont === "wenkai" ||
      bFont === "noto-serif" ||
      bFont === "fraunces" ||
      bFont === "wenkai"
    ) {
      return "noto-serif";
    }
    if (bFont === "plex-mono" || hFont === "plex-mono") {
      return "plex-mono";
    }
    return "geist";
  },
  set: (val: string) => {
    const mapped: FontFamily = (
      val === "editorial" ? "noto-serif" : val === "mono" ? "plex-mono" : val
    ) as FontFamily;
    runSmoothThemeCommit(() => {
      appearance.value.font = mapped;
      appearance.value.headingFont = mapped;
    });
  },
});

function applyAppearancePatch(next: Partial<Theme> & { fontSize?: number; packId?: string }) {
  runSmoothThemeCommit(() => {
    if (next.design && !next.material && !next.palette) {
      commitVisualPreset(next.design);
    } else if (next.design) {
      appearance.value.design = next.design;
    }
    if (next.packId !== undefined) activePackId.value = next.packId;
    if (next.mode) mode.value = next.mode;
    if (next.palette && palettes.some((p) => p.value === next.palette)) {
      palette.value = next.palette;
    }
    if (next.density) density.value = next.density;
    if (next.material) appearance.value.material = next.material;
    if (next.glassVariant) appearance.value.glassVariant = next.glassVariant;
    if (next.transparency !== undefined && Number.isFinite(next.transparency)) {
      appearance.value.transparency = next.transparency;
    } else if (next.material === "solid") {
      delete appearance.value.transparency;
    }
    if (next.decoration) appearance.value.decoration = next.decoration;
    if (next.buttonFeel) appearance.value.buttonFeel = next.buttonFeel;
    if (next.motion) appearance.value.motion = next.motion;
    if (next.font) {
      appearance.value.font = next.font;
      appearance.value.headingFont = next.headingFont ?? next.font;
    }
    if (next.fontSize !== undefined && Number.isFinite(next.fontSize)) {
      fontSize.value = Math.max(13, Math.min(19, Math.round(next.fontSize)));
    } else if (next.scale !== undefined) {
      scale.value = String(next.scale);
    }
  });
}

function handlePickerBundle(bundle: AppearanceBundleOption) {
  applyAppearancePatch({
    packId: bundle.packId ?? bundle.id,
    design: bundle.design as DesignStyle,
    palette: bundle.palette as Palette,
    mode: bundle.mode,
    material: (bundle.material ?? "solid") as Material,
    glassVariant: bundle.glassVariant ?? "regular",
    transparency: bundle.transparency,
    decoration: (bundle.decoration ?? "none") as Decoration,
    font: bundle.font as FontFamily | undefined,
    headingFont: bundle.headingFont as FontFamily | undefined,
    buttonFeel: (bundle.buttonFeel ?? "standard") as ButtonFeel,
    motion: (bundle.motion ?? "standard") as MotionPreset,
  });
}

function handlePickerPalette(val: string) {
  if (palettes.some((p) => p.value === val)) {
    runSmoothThemeCommit(() => {
      activePackId.value = "";
      palette.value = val as Palette;
    });
  }
}

function handlePickerMode(next: Mode) {
  runSmoothThemeCommit(() => {
    mode.value = next;
    if (activePackId.value === "frost-gold" && next === "light") {
      activePackId.value = "";
    }
  });
}

interface AppearanceSnapshot {
  skin: Skin;
  palette: Palette;
  mode: Mode;
  density: Density;
  fontSize: number;
  activePackId: string;
  appearance: Partial<Theme>;
}

function captureAppearanceSnapshot(): AppearanceSnapshot {
  return {
    skin: skin.value,
    palette: palette.value,
    mode: mode.value,
    density: density.value,
    fontSize: fontSize.value,
    activePackId: activePackId.value,
    appearance: { ...appearance.value },
  };
}

function restoreAppearanceSnapshot(snap: AppearanceSnapshot) {
  runSmoothThemeCommit(() => {
    skin.value = snap.skin;
    palette.value = snap.palette;
    mode.value = snap.mode;
    density.value = snap.density;
    fontSize.value = snap.fontSize;
    activePackId.value = snap.activePackId;
    appearance.value = { ...snap.appearance };
  });
}

function resetWorkshopAppearance() {
  const prev = captureAppearanceSnapshot();
  runSmoothThemeCommit(() => {
    skin.value = "console";
    palette.value = "default";
    mode.value = "light";
    density.value = "comfortable";
    fontSize.value = 16;
    activePackId.value = "";
    appearance.value = {
      design: "base",
      font: "geist",
      headingFont: "geist",
      glassVariant: "regular",
    };
  });
  globalToast.value?.notify({
    title: "已恢复默认外观",
    tone: "neutral",
    action: {
      label: "撤销",
      onClick: () => restoreAppearanceSnapshot(prev),
    },
  });
}

function toggleModeQuick(announce = false) {
  runSmoothThemeCommit(() => {
    mode.value = mode.value === "light" ? "dark" : "light";
    if (activePackId.value === "frost-gold" && mode.value === "light") {
      activePackId.value = "";
    }
  });
  if (announce) {
    globalToast.value?.notify({
      title: mode.value === "dark" ? "已切换为深色模式" : "已切换为浅色模式",
      tone: "neutral",
      duration: 2200,
    });
  }
}

async function copyCurrentPageLink() {
  const url = location.href;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    globalToast.value?.notify({
      title: "已复制当前页面链接",
      description: currentGroup.value?.label,
      tone: "success",
      duration: 2400,
    });
  } catch {
    globalToast.value?.notify({
      title: "复制链接失败",
      description: "请手动复制浏览器地址栏链接。",
      tone: "warning",
    });
  }
}

async function switchViewFast(next: string, animated = false) {
  if (next === view.value) {
    navigationOpen.value = false;
    return;
  }
  const commit = () => {
    view.value = next;
  };
  if (animated) {
    startSafeViewTransition(async () => {
      commit();
      await nextTick();
    });
  } else {
    commit();
  }
  await nextTick();
  const el = document.querySelector("#main-content") as HTMLElement | null;
  if (!el) return;
  const active = document.activeElement;
  if (active && active !== el && el.contains(active)) return;
  el.focus({ preventScroll: true });
}

const readHash = () => {
  const nextView = initialView();
  const demo = initialDemoTarget();
  if (demo) {
    handleNavigate({ view: nextView, component: demo });
  } else {
    void switchViewFast(nextView, false);
  }
};

let pendingScrollFocus: string | null = null;
let focusFlashTimer = 0;
let focusSeq = 0;
const focusedDemoTarget = ref<{ component: string; seq: number } | null>(null);

function focusComponentCard(name: string) {
  let attempts = 0;
  const tryScroll = () => {
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-demo-names]"),
    );
    const target = cards.find((card) => {
      const list = (card.getAttribute("data-demo-names") || "")
        .split(/[·,\s]+/)
        .filter(Boolean);
      return list.includes(name);
    });
    if (target) {
      const reduced = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      target.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
      target.classList.remove("demo-card-flash");
      void target.offsetWidth;
      target.classList.add("demo-card-flash");
      if (focusFlashTimer) clearTimeout(focusFlashTimer);
      focusFlashTimer = window.setTimeout(() => {
        target.classList.remove("demo-card-flash");
      }, 1700);
      return;
    }
    if (attempts++ < 15) {
      window.setTimeout(tryScroll, 80);
    }
  };
  void nextTick(tryScroll);
}

function handleNavigate(target: string | { view: string; component?: string }) {
  if (typeof target === "string") {
    focusedDemoTarget.value = null;
    void switchViewFast(target, true);
    return;
  }
  pendingScrollFocus = target.component ?? null;
  focusedDemoTarget.value = target.component
    ? { component: target.component, seq: ++focusSeq }
    : null;
  if (target.component) {
    const nextHash = `#${target.view}?demo=${encodeURIComponent(target.component)}`;
    if (location.hash !== nextHash) {
      history.replaceState(history.state, "", nextHash);
    }
  }
  if (target.view === view.value) {
    if (target.component) focusComponentCard(target.component);
    pendingScrollFocus = null;
  } else {
    void switchViewFast(target.view, false);
    if (target.component) focusComponentCard(target.component);
  }
}

function navigateView(next?: string) {
  navigationOpen.value = false;
  if (!next) return;
  focusedDemoTarget.value = null;
  void switchViewFast(next, true);
}

function handleGlobalShortcuts(event: KeyboardEvent) {
  if (event.isComposing) return;
  const key = event.key.toLowerCase();
  if ((event.metaKey || event.ctrlKey) && !event.altKey && key === "k") {
    event.preventDefault();
    commandOpen.value = !commandOpen.value;
    return;
  }
  if (event.altKey && !event.ctrlKey && !event.metaKey && key === "d") {
    const t = event.target as HTMLElement | null;
    const tag = t?.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      t?.isContentEditable
    ) {
      return;
    }
    event.preventDefault();
    toggleModeQuick(true);
  }
}

onMounted(() => {
  window.addEventListener("hashchange", readHash);
  window.addEventListener("keydown", handleGlobalShortcuts);
});
onUnmounted(() => {
  window.removeEventListener("hashchange", readHash);
  window.removeEventListener("keydown", handleGlobalShortcuts);
});

function applyAppearance(next: Theme) {
  const prev = captureAppearanceSnapshot();
  runSmoothThemeCommit(() => {
    skin.value = next.skin ?? skin.value;
    palette.value = next.palette ?? "default";
    mode.value = next.mode;
    density.value = next.density;
    scale.value = String(next.scale);
    activePackId.value = "";
    const {
      skin: _,
      palette: __,
      mode: ___,
      density: ____,
      scale: _____,
      ...visual
    } = next;
    appearance.value = visual;
  });
  globalToast.value?.notify({
    title: "已将搭配应用到全部组件",
    tone: "success",
    action: {
      label: "撤销",
      onClick: () => restoreAppearanceSnapshot(prev),
    },
  });
}

const icons = {
  cases: Layers,
  overview: Component,
  forms: TextCursorInput,
  navigation: ListFilter,
  overlays: PanelRight,
  feedback: Bell,
  data: Table2,
  themes: PaletteIcon,
  install: Code2,
  motion: Waves,
  compose: SlidersHorizontal,
  assets: Sparkles,
  studio: Bot,
  ai: MessageSquare,
  agent: Cpu,
  logs: Terminal,
  blocks: LayoutPanelTop,
  workbench: Briefcase,
  craft: Wand2,
  optical: Aperture,
};

const groupColors: Record<string, string> = {
  forms: "blue",
  navigation: "violet",
  overlays: "teal",
  feedback: "amber",
  data: "rose",
  blocks: "teal",
  workbench: "amber",
  themes: "lime",
  agent: "violet",
  craft: "rose",
  optical: "blue",
};

const currentGroup = computed(() => groups.find((g) => g.id === view.value)!);
const currentHub = computed(() => {
  for (const tier of navigationTiers) {
    const hub = tier.hubs.find((h) => h.ids.includes(view.value));
    if (hub) {
      return {
        ...hub,
        tierLabel: tier.label,
        views: hub.ids
          .map((id) => groups.find((g) => g.id === id)!)
          .filter(Boolean),
      };
    }
  }
  return null;
});

const breadcrumbItems = computed(() => {
  if (currentHub.value && currentHub.value.views.length > 1) {
    return [
      { label: "OHLao Craft UI", href: "#overview" },
      { label: currentHub.value.label, href: "#" + currentHub.value.primaryId },
      { label: currentGroup.value.label },
    ];
  }
  return [
    { label: "OHLao Craft UI", href: "#overview" },
    { label: currentGroup.value.label },
  ];
});

provide("activeCatalogView", view);

watch(
  currentGroup,
  (group) => {
    if (group && view.value !== "cases") {
      document.title = `${group.label} · OHLao Craft UI`;
    }
  },
  { immediate: true },
);

const currentComponents = computed(() =>
  components.filter((c) => c.group === view.value),
);
const themeCode = computed(
  () =>
    `const theme = ${JSON.stringify({ ...appearance.value, skin: skin.value, palette: palette.value, mode: mode.value, density: density.value, scale: fontScale.value }, null, 2)}\n\n<UiTheme v-bind="theme">\n  <UiButton variant="primary">保存设置</UiButton>\n</UiTheme>`,
);

let stopAutoHideScrollbars: (() => void) | undefined;
let scrollRaf = 0;

function updateBackToTopOverlap() {
  if (!showBackToTop.value) {
    avoidInspectorOverlap.value = false;
    return;
  }
  const inspector = document.querySelector<HTMLElement>(".catalog-inspector");
  if (!inspector) {
    avoidInspectorOverlap.value = false;
    return;
  }
  const rect = inspector.getBoundingClientRect();
  const safeTopThreshold = window.innerHeight - 76;
  const safeLeftThreshold = window.innerWidth - 136;
  avoidInspectorOverlap.value =
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > safeTopThreshold &&
    rect.top < window.innerHeight - 16 &&
    rect.right > safeLeftThreshold;
}

function handleBackToTopScroll() {
  if (scrollRaf) return;
  scrollRaf = window.requestAnimationFrame(() => {
    scrollRaf = 0;
    showBackToTop.value = window.scrollY > 560;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    readProgress.value =
      maxScroll > 240 && window.scrollY > 40
        ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
        : 0;
    updateBackToTopOverlap();
  });
}

function scrollToTop() {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

onMounted(() => {
  stopAutoHideScrollbars = enableAutoHideScrollbars({ idleMs: 800 });
  window.addEventListener("scroll", handleBackToTopScroll, { passive: true });
  window.addEventListener("resize", handleBackToTopScroll, { passive: true });
  handleBackToTopScroll();
  try {
    const p = JSON.parse(
      localStorage.getItem("ai-design-system-preferences") || "{}",
    );
    if (skins.some((s) => s.id === p.skin)) skin.value = p.skin;
    if (palettes.some((s) => s.value === p.palette)) palette.value = p.palette;
    if (["light", "dark"].includes(p.mode)) mode.value = p.mode;
    if (["comfortable", "compact"].includes(p.density))
      density.value = p.density;
    if (typeof p.activePackId === "string") activePackId.value = p.activePackId;
    if (Number.isFinite(p.fontSize)) {
      fontSize.value = Math.max(13, Math.min(19, Math.round(p.fontSize)));
    } else if (p.scale !== undefined) {
      scale.value = String(p.scale);
    }
    if (p.appearance)
      appearance.value = parseDesignRecipe({
        version: 1,
        name: "预览",
        layout: "sidebar",
        theme: p.appearance,
        override: {},
      }).theme;
  } catch {}
  const initialDemo = initialDemoTarget();
  if (initialDemo) {
    focusedDemoTarget.value = { component: initialDemo, seq: ++focusSeq };
    focusComponentCard(initialDemo);
  }
});

onUnmounted(() => {
  stopAutoHideScrollbars?.();
  window.removeEventListener("scroll", handleBackToTopScroll);
  window.removeEventListener("resize", handleBackToTopScroll);
  if (scrollRaf) {
    window.cancelAnimationFrame(scrollRaf);
    scrollRaf = 0;
  }
});

watch(
  mode,
  (next) => {
    document.documentElement.dataset.uiMode = next;
    document.documentElement.style.colorScheme = next;
  },
  { immediate: true },
);

watch(
  [skin, palette, mode, density, fontSize, activePackId, appearance],
  () => {
    try {
      localStorage.setItem(
        "ai-design-system-preferences",
        JSON.stringify({
          skin: skin.value,
          palette: palette.value,
          mode: mode.value,
          density: density.value,
          scale: scale.value,
          fontSize: fontSize.value,
          activePackId: activePackId.value,
          appearance: appearance.value,
        }),
      );
    } catch {}
  },
  { deep: true },
);

const scrollRestore = createScrollRestoration({
  storageKey: "ohlao-catalog-scroll-v1",
});

function prefetchCommandIndex() {
  void prefetchCatalogIndex();
}

watch(view, (next, prev) => {
  if (prev && prev !== next) {
    scrollRestore.save(prev);
  }
  if (initialView() !== next) location.hash = next;
  navigationOpen.value = false;
  apiDrawerOpen.value = false;
  themesTab.value = "semantic";
  if (!pendingScrollFocus) {
    const restored = scrollRestore.restore(next);
    if (!restored) {
      window.scrollTo({ top: 0 });
    }
  }
  pendingScrollFocus = null;
});
</script>

<template>
  <UiTheme
    :skin="skin"
    :design="visualLanguage"
    :material="appearance.material"
    :glass-variant="appearance.glassVariant"
    :transparency="appearance.transparency"
    :decoration="appearance.decoration"
    :button-feel="appearance.buttonFeel"
    :palette="palette"
    :mode="mode"
    :density="density"
    :font="appearance.font"
    :heading-font="appearance.headingFont"
    :motion="appearance.motion"
    :scale="fontScale"
    :data-ui-force-glass="forceGlassPreview ? 'true' : undefined"
    class="studio-shell"
  >
    <UiToastProvider ref="globalToast">
      <a href="#main-content" class="catalog-skip" @click.prevent="focusMain"
        >跳至内容</a
      >
      <aside class="studio-sidebar">
        <a
          class="studio-brand"
          href="#overview"
          @click.prevent="navigateView('overview')"
        >
          <span class="brand-mark">OC</span>
          <span>
            <strong>OHLao Craft UI</strong>
            <small>设计资产工坊</small>
          </span>
        </a>
        <button
          class="catalog-menu-toggle"
          aria-label="打开导航"
          :aria-expanded="navigationOpen"
          @click="navigationOpen = true"
        >
          <Menu :size="17" />导航
        </button>
        <CatalogNavigation
          :active="view"
          :icons="icons"
          :colors="groupColors"
          @navigate="navigateView"
        />
        <div class="sidebar-bottom">
          <span>开源设计工坊<small>v{{ release.version }}</small></span>
          <Code2 :size="16" />
        </div>
      </aside>
      <UiDrawer
        v-model:open="navigationOpen"
        title="浏览设计库"
        description="组件、整页样板与接入指南"
        side="right"
      >
        <CatalogNavigation
          class="catalog-mobile-nav ui-safe-bottom"
          :active="view"
          :icons="icons"
          :colors="groupColors"
          @navigate="navigateView"
        />
      </UiDrawer>
      <div class="studio-body">
        <header class="studio-topbar">
          <UiBreadcrumbs :items="breadcrumbItems" />
          <div class="ui-actions">
            <button
              type="button"
              class="topbar-cmd-trigger"
              aria-label="打开全局命令面板"
              @pointerenter="prefetchCommandIndex"
              @focus="prefetchCommandIndex"
              @click="commandOpen = true"
            >
              <Search :size="13" aria-hidden="true" />
              <span>快速跳转…</span>
              <kbd class="topbar-kbd">{{ isMac ? "⌘K" : "Ctrl K" }}</kbd>
            </button>
            <span class="topbar-version">v{{ release.version }}</span>
            <UiAppearancePicker
              v-model:open="topbarPickerOpen"
              :mode="mode"
              :design="visualLanguage"
              :palette="palette === 'default' ? 'neutral-black' : palette"
              :pack="activePackId || undefined"
              :font="pickerFont"
              :font-size="fontSize"
              :density="density"
              :bundles="topbarBundles"
              show-more-bundles
              label="快捷外观设置"
              show-reset
              @update:mode="handlePickerMode"
              @update:design="visualLanguage = $event as DesignStyle"
              @update:palette="handlePickerPalette"
              @update:font="pickerFont = $event"
              @update:font-size="fontSize = $event"
              @update:density="density = $event"
              @select-bundle="handlePickerBundle"
              @reset="resetWorkshopAppearance"
            />
            <UiTooltip :text="mode === 'light' ? '切换深色 (Alt+D)' : '切换浅色 (Alt+D)'">
              <button
                type="button"
                class="topbar-mode-btn ui-hit-expand"
                :aria-label="mode === 'light' ? '切换深色' : '切换浅色'"
                @click="toggleModeQuick(false)"
              >
                <Moon v-if="mode === 'light'" :size="15" aria-hidden="true" />
                <Sun v-else :size="15" aria-hidden="true" />
              </button>
            </UiTooltip>
            <UiButton size="sm" @click="navigateView('install')">
              接入项目 <ArrowUpRight :size="14" />
            </UiButton>
          </div>
          <span
            class="topbar-progress"
            :data-visible="readProgress > 0 ? 'true' : undefined"
            :style="{ transform: `scaleX(${readProgress})` }"
            aria-hidden="true"
          />
        </header>
        <main id="main-content" tabindex="-1">
          <div v-if="view !== 'cases'" class="page-heading">
            <div class="page-heading-title">
              <h1>{{ currentGroup.title }}</h1>
              <p>{{ currentGroup.description }}</p>
            </div>
            <div v-if="view === 'overview'" class="page-heading-actions">
              <span class="edition-mark">{{ vueCount }} Vue · {{ reactCount }} React</span>
              <UiButton size="sm" variant="secondary" @click="navigateView('cases')">
                样板 12
              </UiButton>
              <UiButton size="sm" variant="secondary" @click="navigateView('compose')">
                组合器
              </UiButton>
            </div>
            <div v-else-if="currentComponents.length" class="page-heading-actions">
              <UiButton
                size="sm"
                variant="secondary"
                @click="apiDrawerOpen = true"
              >
                导出接口 ({{ currentComponents.length }})
              </UiButton>
              <UiButton size="sm" variant="ghost" @click="navigateView('overview')">
                返回总览
              </UiButton>
            </div>
          </div>

          <nav
            v-if="currentHub && currentHub.views.length > 1"
            class="catalog-hub-bar"
            :aria-label="currentHub.label + '子频道切换'"
          >
            <span class="catalog-hub-label">{{ currentHub.label }}</span>
            <div class="catalog-hub-pills">
              <a
                v-for="sub in currentHub.views"
                :key="sub.id"
                :href="'#' + sub.id"
                class="catalog-hub-pill"
                :aria-current="view === sub.id ? 'page' : undefined"
                :data-active="view === sub.id ? 'true' : undefined"
                @click.exact.prevent="navigateView(sub.id)"
              >
                <component
                  :is="icons[sub.id as keyof typeof icons]"
                  :size="14"
                  aria-hidden="true"
                />
                <span>{{ sub.label }}</span>
                <small v-if="sub.count" aria-hidden="true">{{ sub.count }}</small>
              </a>
            </div>
          </nav>

          <UiTheme
            v-bind="appearance"
            :skin="skin"
            :palette="palette"
            :mode="mode"
            :density="density"
            :scale="fontScale"
            :data-ui-force-glass="forceGlassPreview ? 'true' : undefined"
            class="component-stage"
            :class="{ 'ui-scene': view !== 'compose' }"
          >
            <div :key="view" class="catalog-stage-view">
              <CaseExamples v-if="view === 'cases'" />
              <DesignComposer
                v-else-if="view === 'compose'"
                @apply="applyAppearance"
              />
              <StudioExamples v-else-if="view === 'studio'" />
              <AssetExamples v-else-if="view === 'assets'" />
              <OpticalExamples v-else-if="view === 'optical'" />
              <AiExamples v-else-if="view === 'ai'" />
              <AgentExamples v-else-if="view === 'agent'" />
              <TaskLogExamples v-else-if="view === 'logs'" />
              <template v-else-if="view === 'themes'">
                <div class="catalog-subtabs">
                  <UiTabs
                    v-model="themesTab"
                    label="配色内容分组"
                    variant="segment"
                    :items="[
                      { value: 'semantic', label: '外观选择器与语义色' },
                      { value: 'palettes', label: `全量语义色板 (${nonDefaultPalettes.length})` },
                      { value: 'all', label: '全部展示' },
                    ]"
                  />
                </div>
                <template v-if="themesTab === 'semantic' || themesTab === 'all'">
                  <AppearanceExamples @apply-theme="applyAppearancePatch" />
                  <ColorExamples />
                </template>
                <template v-if="themesTab === 'palettes' || themesTab === 'all'">
                  <div class="section-heading">
                    <div>
                      <h2>标准语义色板 · 跨结构与浮层同步</h2>
                      <p>全部色板统一源自 @ai-design-system/tokens 标准命名，切换后自动传递至所有控件与弹窗。</p>
                    </div>
                  </div>
                  <div class="palette-grid">
                    <UiTheme
                      v-for="item in nonDefaultPalettes"
                      :key="item.value"
                      :skin="skin"
                      :palette="item.value"
                      :mode="mode"
                      class="palette-sample"
                    >
                      <div class="palette-dots"><i /><i /><i /></div>
                      <strong>{{ item.label }}</strong>
                      <div class="ui-actions">
                        <UiBadge tone="accent">选中态</UiBadge>
                        <UiButton
                          size="sm"
                          variant="primary"
                          :aria-pressed="palette === item.value"
                          @click="handlePickerPalette(item.value)"
                        >
                          {{ palette === item.value ? "使用中" : "应用" }}
                        </UiButton>
                      </div>
                    </UiTheme>
                  </div>
                  <DemoCard
                    title="同一套接口，随项目组合"
                    names="UiTheme"
                    :code="themeCode"
                  >
                    <div class="ui-actions">
                      <UiButton variant="primary">主操作</UiButton>
                      <UiButton>次操作</UiButton>
                      <UiBadge tone="success">状态独立</UiBadge>
                      <UiPopover label="主题浮层">
                        <template #trigger>
                          <UiButton>查看浮层主题</UiButton>
                        </template>
                        <div class="form-stack">
                          <strong>主题跟随到浮层</strong>
                          <UiSwitch v-model="enabled" label="活动提醒" />
                        </div>
                      </UiPopover>
                    </div>
                  </DemoCard>
                </template>
              </template>
              <InstallGuide v-else-if="view === 'install'" />
              <MotionExamples v-else-if="view === 'motion'" />
              <CraftPrimitivesExamples v-else-if="view === 'craft'" />
              <ComponentExamples
                v-else
                :view="view"
                :focus-target="focusedDemoTarget"
                @navigate="handleNavigate"
              />
            </div>
          </UiTheme>

          <UiDrawer
            v-model:open="apiDrawerOpen"
            :title="`${currentGroup.label} · 导出与接口 (${currentComponents.length})`"
            description="当前分组演示使用的组件导出与核心接口。"
          >
            <div v-if="currentComponents.length" class="catalog-api-drawer-body">
              <UiTable caption="组件接口">
                <template #head>
                  <tr>
                    <th scope="col">导出</th>
                    <th scope="col">主要接口</th>
                    <th scope="col">可以复用的行为</th>
                  </tr>
                </template>
                <tr v-for="item in currentComponents" :key="item.name">
                  <td>
                    <code>{{ item.name }}</code>
                  </td>
                  <td>{{ item.api }}</td>
                  <td>{{ item.detail }}</td>
                </tr>
              </UiTable>
            </div>
          </UiDrawer>
          <UiButton
            v-if="showBackToTop"
            size="sm"
            variant="secondary"
            class="back-to-top-btn"
            :class="{ 'is-avoiding-inspector': avoidInspectorOverlap }"
            aria-label="回到顶部"
            @click="scrollToTop"
          >
            <ArrowUp :size="14" /> 回到顶部
          </UiButton>
          <footer class="studio-footer">
            <span>OHLao Craft UI · v{{ release.version }}</span>
            <span>一套源码，多维表达</span>
          </footer>
        </main>
      </div>
      <GlobalCommandPalette
        v-model:open="commandOpen"
        :active-view="view"
        :mode="mode"
        :visual-language="visualLanguage"
        :active-pack="activePackId"
        :icons="icons"
        @navigate="handleNavigate"
        @toggle-mode="toggleModeQuick(true)"
        @select-design="visualLanguage = $event"
        @select-pack="applyThemePack"
        @reset-appearance="resetWorkshopAppearance"
        @copy-current-url="copyCurrentPageLink"
      />
    </UiToastProvider>
  </UiTheme>
</template>
