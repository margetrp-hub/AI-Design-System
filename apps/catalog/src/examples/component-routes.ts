import { components, groups } from "../library";

export interface ComponentRouteTarget {
  view: string;
  groupLabel: string;
  hasDedicatedDemo: boolean;
}

const COMPONENT_VIEW_OVERRIDES: Record<string, string> = {
  UiPageHeader: "blocks",
  UiCtaBand: "blocks",
  UiSiteFooter: "blocks",
  UiBentoGrid: "blocks",
  UiSettingsSection: "blocks",
  UiAppearancePicker: "themes",
  UiTheme: "themes",
  UiPanel: "data",
  UiSurface: "overview",
  UiLens: "overview",
  UiExpandableSearch: "navigation",
  UiFocusCards: "data",
  UiFeatureCompareTable: "data",
  UiNotificationCenter: "feedback",
  UiUptimeCard: "feedback",
  UiStatusIsland: "feedback",
  UiTaskLog: "logs",
  UiTerminal: "assets",
  UiAiComposer: "ai",
  UiGhostInput: "ai",
  UiAiSuggestion: "ai",
  UiToolActivity: "ai",
  UiLiquidGlassDock: "optical",
  UiOpticalCommandBar: "optical",
  UiMagneticVernier: "optical",
  UiOrbitalMagnifier: "optical",
  UiLiquidMorphButton: "optical",
  UiGyroResonator: "optical",
  UiLayout: "compose",
  UiViewportFrame: "cases",
  UiFoldedNote: "studio",
  UiWordSwitch: "studio",
  UiStudioAvatar: "studio",
  UiStudioScene: "studio",
  UiStudioWorkbench: "studio",
  UiAuthCharacters: "assets",
  UiAuthLayout: "assets",
  UiBackdrop: "assets",
  UiCommandDock: "assets",
  UiGlowBorder: "assets",
  UiSignalOrbit: "assets",
  UiTimeline: "assets",
};

const DOMAIN_FALLBACK_VIEWS: Record<string, string> = {
  primitives: "overview",
  forms: "forms",
  navigation: "navigation",
  overlay: "overlays",
  overlays: "overlays",
  data: "data",
  shell: "blocks",
  layout: "compose",
  workbench: "workbench",
  maas: "workbench",
  billing: "workbench",
  ops: "workbench",
  governance: "workbench",
  platform: "workbench",
  advanced: "workbench",
  media: "workbench",
  ai: "agent",
  effects: "assets",
  motion: "motion",
  studio: "studio",
};

const DEDICATED_LIBRARY_SET = new Set(components.map((c) => c.name));

export function resolveComponentRoute(
  name: string,
  domain: string,
  layer: string,
): ComponentRouteTarget {
  const libMatch = components.find((c) => c.name === name);
  const view =
    COMPONENT_VIEW_OVERRIDES[name] ??
    libMatch?.group ??
    DOMAIN_FALLBACK_VIEWS[domain] ??
    (layer === "ai"
      ? "agent"
      : layer === "studio"
        ? "studio"
        : layer === "effects"
          ? "assets"
          : "overview");

  const groupLabel = groups.find((g) => g.id === view)?.label ?? "组件展厅";
  const hasDedicatedDemo =
    Boolean(COMPONENT_VIEW_OVERRIDES[name]) || DEDICATED_LIBRARY_SET.has(name);

  return { view, groupLabel, hasDedicatedDemo };
}
