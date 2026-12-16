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
} from "@ai-design-system/effects";
import { prefetchCatalogIndex } from "./GlobalCommandPalette.vue";
import {
  UiTheme,
  UiButton,
  UiSelect,
  UiBadge,
  UiPopover,
  UiSwitch,
  UiTable,
  UiBreadcrumbs,
  UiTooltip,
  UiSlider,
  UiDrawer,
  UiTabs,
  UiAppearancePicker,
  UiToastProvider,
  type AppearanceBundleOption,
  type Skin,
  type Palette,
  type Mode,
  type Density,
  type FontFamily,
  type Theme,
  type DesignStyle,
  compositionChoices,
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
const GlassExamples = defineAsyncComponent(
  () => import("./GlassExamples.vue"),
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
import LanguagePicker from "./LanguagePicker.vue";
import DemoCard from "./DemoCard.vue";
import CatalogNavigation from "./CatalogNavigation.vue";
import GlobalCommandPalette from "./GlobalCommandPalette.vue";
const InstallGuide = defineAsyncComponent(() => import("./InstallGuide.vue"));
const AppearanceExamples = defineAsyncComponent(
  () => import("./examples/AppearanceExamples.vue"),
);
import { components, palettes, groups, skins } from "./library";
import release from "../../../package.json";
import { catalogCounts } from "./catalog-meta";
const vueCount = catalogCounts.vue;
const reactCount = catalogCounts.react;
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
const fineTuneOpen = ref(false);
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
  enabled = ref(true);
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
const visualLanguage = computed({
  get: () => appearance.value.design ?? "base",
  set: (value: DesignStyle) => {
    const preset = THEME_PRESETS[DESIGN_TO_PRESET[value]];
    const recipe = designRecipes.find((r) => r.theme.design === value);
    const resolved = preset ?? recipe?.theme;
    if (resolved)
      applyAppearance({
        skin: skin.value,
        ...resolved,
        palette: resolved.palette ?? "default",
        mode: mode.value,
        density: density.value,
        scale: fontScale.value,
      });
  },
});
provide("activeVisualLanguage", visualLanguage);
provide("applyVisualLanguage", (design: DesignStyle) => {
  visualLanguage.value = design;
});
const glassTransparency = computed({
  get: () => [appearance.value.transparency ?? 72],
  set: (value: number[]) => (appearance.value.transparency = value[0] ?? 72),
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
const topbarBundles: AppearanceBundleOption[] = [
  {
    id: "ios-liquid-glass",
    label: "液态 · 玻璃 · 浅色",
    badge: "液态玻璃",
    description: "流体壁纸、透明折射镜片与宽椭圆控件",
    design: "ios",
    palette: "ios",
    mode: "light",
    swatches: ["#e6eefb", "#007aff"],
    preview: {
      bg: "linear-gradient(135deg, #60a5fa 0%, #f472b6 55%, #fb923c 100%)",
      surface: "rgba(255, 255, 255, 0.56)",
      accent: "#007aff",
      text: "#1d1d1f",
      border: "rgba(255, 255, 255, 0.78)",
      glass: true,
    },
  },
  {
    id: "ios-liquid-dark",
    label: "液态 · 玻璃 · 深空",
    badge: "液态深空",
    description: "深空夜幕极光搭配中性烟灰透明玻璃与亮晴空蓝",
    design: "ios",
    palette: "ios",
    mode: "dark",
    swatches: ["#090b10", "#0a84ff"],
    preview: {
      bg: "linear-gradient(135deg, #0c192c 0%, #1e1b4b 55%, #3b0764 100%)",
      surface: "rgba(34, 35, 42, 0.62)",
      accent: "#0a84ff",
      text: "#f5f5f7",
      border: "rgba(255, 255, 255, 0.22)",
      glass: true,
    },
  },
  {
    id: "google-m3-light",
    label: "彩阶 · 质感 · 浅色",
    badge: "彩阶浅色",
    description: "色调分层无硬框卡片、胶囊高亮与柔和浮影",
    design: "material",
    palette: "google",
    mode: "light",
    swatches: ["#f0f4f9", "#0b57d0"],
    preview: {
      bg: "#f0f4f9",
      surface: "#ffffff",
      accent: "#0b57d0",
      text: "#1f1f1f",
      border: "transparent",
    },
  },
  {
    id: "google-m3-dark",
    label: "彩阶 · 质感 · 深空",
    badge: "彩阶深空",
    description: "深炭黑多级表面、天蓝胶囊与夜幕柔和投影",
    design: "material",
    palette: "google",
    mode: "dark",
    swatches: ["#131314", "#a8c7fa"],
    preview: {
      bg: "#131314",
      surface: "#1e1f20",
      accent: "#a8c7fa",
      text: "#e3e3e3",
      border: "transparent",
    },
  },
  {
    id: "liquid-black-gold",
    label: "霜降 · 黑金",
    badge: "霜降黑金",
    description: "深邃曜石霜透玻璃搭配 24K 香槟金棱线折射光泽",
    design: "glass",
    palette: "black-gold",
    mode: "dark",
    swatches: ["#0b0a08", "#e2be68"],
    preview: {
      bg: "linear-gradient(135deg, #110f0b 0%, #241d11 100%)",
      surface: "rgba(255, 240, 200, 0.09)",
      accent: "#e2be68",
      text: "#f8f0dc",
      border: "rgba(226, 190, 104, 0.32)",
      glass: true,
    },
  },
  { id: "geist-dark", label: "墨界 · 深空", design: "geist", palette: "neutral-black", mode: "dark", swatches: ["#0d1118", "#f8fafc"] },
  { id: "carbon-blueprint", label: "格构 · 蓝图", design: "carbon", palette: "cobalt", mode: "dark", swatches: ["#161616", "#0f62fe"] },
  { id: "astryx-jade", label: "素构 · 青绿", design: "astryx", palette: "jade", mode: "light", swatches: ["#f4f5f6", "#35765d"] },
  { id: "pop-brutal", label: "波普 · 粗野扁平", design: "brutal", palette: "pop", mode: "light", swatches: ["#ffd400", "#111111"] },
  { id: "nexus-console", label: "玄枢 · 商业中台", design: "nexus", palette: "nexus", mode: "light", swatches: ["#f1f2f4", "#282828"] },
  { id: "wasteland-industrial", label: "废土 · 工业重工", design: "carbon", palette: "wasteland-industrial", mode: "dark", swatches: ["#0b0e12", "#f59e0b"] },
  { id: "bento-saas", label: "便当 · 柔影卡片", design: "bento", palette: "bento", mode: "light", swatches: ["#faf7f2", "#4f46e5"] },
  { id: "obsidian-oled", label: "曜石 · 极光终端", design: "obsidian", palette: "obsidian", mode: "dark", swatches: ["#000000", "#a78bfa"] },
];
const pickerFont = computed<string>({
  get: () => {
    const f = appearance.value.font ?? "geist";
    if (f === "fraunces" || f === "noto-serif") return "noto-serif";
    if (f === "plex-mono") return "plex-mono";
    if (f === "system") return "system";
    return "geist";
  },
  set: (val: string) => {
    const mapped: FontFamily = (val === "editorial" ? "noto-serif" : val === "mono" ? "plex-mono" : val) as FontFamily;
    appearance.value.font = mapped;
    appearance.value.headingFont = mapped;
  },
});
function applyAppearancePatch(next: Partial<Theme> & { fontSize?: number }) {
  if (next.design) visualLanguage.value = next.design;
  if (next.mode) mode.value = next.mode;
  if (next.palette && palettes.some((p) => p.value === next.palette)) {
    palette.value = next.palette;
  }
  if (next.density) density.value = next.density;
  if (next.font) {
    appearance.value.font = next.font;
    appearance.value.headingFont = next.headingFont ?? next.font;
  }
  if (next.fontSize !== undefined && Number.isFinite(next.fontSize)) {
    fontSize.value = Math.max(13, Math.min(19, Math.round(next.fontSize)));
  } else if (next.scale !== undefined) {
    scale.value = String(next.scale);
  }
}
function handlePickerBundle(bundle: AppearanceBundleOption) {
  applyAppearancePatch({
    design: bundle.design as DesignStyle,
    palette: bundle.palette as Palette,
    mode: bundle.mode,
  });
}
function handlePickerPalette(val: string) {
  if (palettes.some((p) => p.value === val)) palette.value = val as Palette;
}
interface AppearanceSnapshot {
  skin: Skin;
  palette: Palette;
  mode: Mode;
  density: Density;
  fontSize: number;
  appearance: Partial<Theme>;
}
function captureAppearanceSnapshot(): AppearanceSnapshot {
  return {
    skin: skin.value,
    palette: palette.value,
    mode: mode.value,
    density: density.value,
    fontSize: fontSize.value,
    appearance: { ...appearance.value },
  };
}
function restoreAppearanceSnapshot(snap: AppearanceSnapshot) {
  skin.value = snap.skin;
  palette.value = snap.palette;
  mode.value = snap.mode;
  density.value = snap.density;
  fontSize.value = snap.fontSize;
  appearance.value = { ...snap.appearance };
}
function resetWorkshopAppearance() {
  const prev = captureAppearanceSnapshot();
  skin.value = "console";
  palette.value = "default";
  mode.value = "light";
  density.value = "comfortable";
  fontSize.value = 16;
  appearance.value = { design: "base", font: "geist", headingFont: "geist", glassVariant: "regular" };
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
  mode.value = mode.value === "light" ? "dark" : "light";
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
async function switchViewFast(next: string) {
  if (next === view.value) return;
  view.value = next;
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
    void switchViewFast(nextView);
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
    void switchViewFast(target);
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
    void switchViewFast(target.view);
    if (target.component) focusComponentCard(target.component);
  }
}

function navigateView(next: string) {
  focusedDemoTarget.value = null;
  void switchViewFast(next);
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
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t?.isContentEditable) {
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
  skin.value = next.skin ?? skin.value;
  palette.value = next.palette ?? "default";
  mode.value = next.mode;
  density.value = next.density;
  scale.value = String(next.scale);
  const {
    skin: _,
    palette: __,
    mode: ___,
    density: ____,
    scale: _____,
    ...visual
  } = next;
  appearance.value = visual;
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
  [skin, palette, mode, density, fontSize, appearance],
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
      <a class="studio-brand" href="#" @click.prevent="view = 'overview'"
        ><span class="brand-mark">OC</span
        ><span
          ><strong>OHLao Craft UI</strong
          ><small>设计资产工坊</small></span
        ></a
      >
      <button
        class="catalog-menu-toggle"
        aria-label="打开导航"
        :aria-expanded="navigationOpen"
        @click="navigationOpen = true"
      >
        <Menu :size="17" />导航
      </button>
      <CatalogNavigation :active="view" :icons="icons" :colors="groupColors" />
      <div class="sidebar-bottom">
        <span
          >开源设计工坊<small>v{{ release.version }}</small></span
        ><Code2 :size="18" />
      </div>
    </aside>
    <UiDrawer
      v-model:open="navigationOpen"
      title="浏览设计库"
      description="组件、案例与接入指南"
      side="right"
    >
      <CatalogNavigation
        class="catalog-mobile-nav ui-safe-bottom"
        :active="view"
        :icons="icons"
        :colors="groupColors"
        @navigate="navigationOpen = false"
      />
    </UiDrawer>
    <div class="studio-body">
      <header class="studio-topbar">
        <UiBreadcrumbs
          :items="[
            { label: 'OHLao Craft UI' },
            { label: currentGroup.label },
          ]"
        />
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
          <span class="topbar-version">UI · v{{ release.version }}</span
          ><UiAppearancePicker
            v-model:open="topbarPickerOpen"
            :mode="mode"
            :design="visualLanguage"
            :palette="palette === 'default' ? 'neutral-black' : palette"
            :font="pickerFont"
            :font-size="fontSize"
            :density="density"
            :bundles="topbarBundles"
            label="快捷外观设置"
            show-reset
            @update:mode="mode = $event"
            @update:design="visualLanguage = $event as DesignStyle"
            @update:palette="handlePickerPalette"
            @update:font="pickerFont = $event"
            @update:font-size="fontSize = $event"
            @update:density="density = $event"
            @select-bundle="handlePickerBundle"
            @reset="resetWorkshopAppearance"
          /><UiTooltip :text="mode === 'light' ? '切换深色 (Alt+D)' : '切换浅色 (Alt+D)'"
            ><button
              type="button"
              class="topbar-mode-btn ui-hit-expand"
              :aria-label="mode === 'light' ? '切换深色' : '切换浅色'"
              @click="toggleModeQuick(false)"
              ><Moon v-if="mode === 'light'" :size="15" aria-hidden="true" /><Sun
                v-else
                :size="15"
                aria-hidden="true" /></button></UiTooltip
          ><UiButton @click="view = 'install'"
            >接入项目 <ArrowUpRight
          /></UiButton>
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
              案例 12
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
        <div
          v-if="view === 'overview'"
          class="theme-toolbar"
          aria-label="演示主题设置"
        >
          <div class="theme-toolbar-main">
            <LanguagePicker v-model="visualLanguage" />
            <div class="theme-toolbar-quick">
              <UiButton
                size="sm"
                :variant="fineTuneOpen ? 'primary' : 'ghost'"
                :aria-expanded="fineTuneOpen"
                aria-controls="theme-fine-tune-drawer"
                @click="fineTuneOpen = !fineTuneOpen"
              >
                <SlidersHorizontal :size="13" /> 微调
              </UiButton>
            </div>
          </div>
          <div
            v-if="fineTuneOpen"
            id="theme-fine-tune-drawer"
            class="theme-toolbar-drawer"
            role="region"
            aria-label="精细微调选项"
          >
            <UiSelect
              v-model="palette"
              label="配色"
              :options="palettes"
            />
            <UiSelect
              v-model="density"
              label="密度"
              :options="[
                { value: 'comfortable', label: '舒适' },
                { value: 'compact', label: '紧凑' },
              ]"
            />
            <UiSelect
              v-model="scale"
              label="字号"
              :options="[
                { value: '0.8125', label: '13px (81%)' },
                { value: '0.875', label: '14px (88%)' },
                { value: '0.9375', label: '15px (94%)' },
                { value: '1', label: '100% (16px)' },
                { value: '1.0625', label: '17px (106%)' },
                { value: '1.1', label: '110% (18px)' },
                { value: '1.2', label: '120% (19px)' },
              ]"
            />
            <UiSelect
              v-model="appearance.font"
              label="正文"
              :options="
                compositionChoices.font.map(([value, label]) => ({
                  value,
                  label,
                }))
              "
            />
            <UiSelect
              v-model="appearance.headingFont"
              label="标题"
              :options="
                compositionChoices.font.map(([value, label]) => ({
                  value,
                  label,
                }))
              "
            />
            <UiSelect
              v-if="
                appearance.material === 'liquid' ||
                appearance.material === 'glass'
              "
              v-model="appearance.glassVariant"
              label="玻璃质感"
              :options="
                compositionChoices.glassVariant.map(([value, label]) => ({
                  value,
                  label,
                }))
              "
            />
            <UiSlider
              v-if="
                appearance.material === 'liquid' ||
                appearance.material === 'glass'
              "
              v-model="glassTransparency"
              label="玻璃透明度"
              unit="%"
            />
            <UiButton size="sm" variant="ghost" @click="resetWorkshopAppearance">
              重置外观
            </UiButton>
          </div>
        </div>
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
          <GlassExamples
            v-if="
              view === 'overview' &&
              (appearance.design === 'ios' ||
                appearance.material === 'liquid')
            "
            v-model:respect-system-reduce="respectSystemReduce"
            :force-glass="true"
          />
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
                  { value: 'semantic', label: '外观与语义色' },
                  { value: 'palettes', label: '全部配色方案 (9)' },
                  { value: 'all', label: '全部展示' },
                ]"
              />
            </div>
            <template v-if="themesTab === 'semantic' || themesTab === 'all'">
              <AppearanceExamples @apply-theme="applyAppearancePatch" />
              <div class="ui-actions" style="margin: 18px 0">
                <UiButton variant="primary" @click="view = 'compose'"
                  >进入完整设计组合器（骨架 / 材质 / 导出）</UiButton
                >
              </div>
              <ColorExamples />
            </template>
            <template v-if="themesTab === 'palettes' || themesTab === 'all'">
              <div class="section-heading">
                <div>
                  <h2>以前的配色，现在可以直接用</h2>
                  <p>配色与组件结构分开，所有控件与浮层共同切换。</p>
                </div>
              </div>
            <div class="palette-grid">
              <UiTheme
                v-for="item in palettes.filter((p) => p.value !== 'default')"
                :key="item.value"
                :skin="skin"
                :palette="item.value as Palette"
                :mode="mode"
                class="palette-sample"
                ><div class="palette-dots"><i /><i /><i /></div>
                <strong>{{ item.label }}</strong>
                <div class="ui-actions">
                  <UiBadge tone="accent">选中态</UiBadge
                  ><UiButton
                    size="sm"
                    variant="primary"
                    :aria-pressed="palette === item.value"
                    @click="palette = item.value as Palette"
                    >{{ palette === item.value ? "使用中" : "应用" }}</UiButton
                  >
                </div></UiTheme
              >
            </div>
            <DemoCard
              title="同一套接口，随项目组合"
              names="UiTheme"
              :code="themeCode"
              ><div class="ui-actions">
                <UiButton variant="primary">主操作</UiButton
                ><UiButton>次操作</UiButton
                ><UiBadge tone="success">状态独立</UiBadge
                ><UiPopover label="主题浮层"
                  ><template #trigger
                    ><UiButton>查看浮层主题</UiButton></template
                  >
                  <div class="form-stack">
                    <strong>主题跟随到浮层</strong
                    ><UiSwitch v-model="enabled" label="活动提醒" /></div
                ></UiPopover></div></DemoCard
              >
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
        </UiTheme>
        <div v-if="view === 'overview'" class="category-grid">
          <a
            v-for="group in groups.filter((g) => g.count)"
            :key="group.id"
            :href="'#' + group.id"
            class="category-card"
            @click.exact.prevent="navigateView(group.id)"
          >
            <span class="ui-color-icon" aria-hidden="true"
              ><component :is="icons[group.id as keyof typeof icons]"
            /></span>
            <div>
              <strong>{{ group.label }}</strong>
              <p>{{ group.short }}</p>
            </div>
            <span>{{ group.count }} <ArrowUpRight :size="14" /></span>
          </a>
        </div>
        <UiDrawer
          v-model:open="apiDrawerOpen"
          :title="`${currentGroup.label} · 导出与接口 (${currentComponents.length})`"
          description="当前分组演示使用的组件导出与核心接口。"
        >
          <div v-if="currentComponents.length" class="catalog-api-drawer-body">
            <UiTable caption="组件接口"
              ><template #head
                ><tr>
                  <th scope="col">导出</th>
                  <th scope="col">主要接口</th>
                  <th scope="col">可以复用的行为</th>
                </tr></template
              >
              <tr v-for="item in currentComponents" :key="item.name">
                <td>
                  <code>{{ item.name }}</code>
                </td>
                <td>{{ item.api }}</td>
                <td>{{ item.detail }}</td>
              </tr></UiTable
            >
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
          <span>OHLao Craft UI · v{{ release.version }}</span
          ><span>一套源码，多维表达</span>
        </footer>
      </main>
    </div>
    <GlobalCommandPalette
      v-model:open="commandOpen"
      :active-view="view"
      :mode="mode"
      :visual-language="visualLanguage"
      :icons="icons"
      @navigate="handleNavigate"
      @toggle-mode="toggleModeQuick(true)"
      @select-design="visualLanguage = $event"
      @reset-appearance="resetWorkshopAppearance"
      @copy-current-url="copyCurrentPageLink"
    />
    </UiToastProvider>
  </UiTheme>
</template>
