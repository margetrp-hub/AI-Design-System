const loaded = new Set<string>();

const FONT_IMPORTERS: Record<string, () => Promise<unknown>> = {
  "noto-sans": () => import("@fontsource-variable/noto-sans-sc/index.css"),
  "noto-serif": () => import("@fontsource-variable/noto-serif-sc/index.css"),
  manrope: () => import("@fontsource-variable/manrope/index.css"),
  "space-grotesk": () => import("@fontsource-variable/space-grotesk/index.css"),
  fraunces: () => import("@fontsource-variable/fraunces/index.css"),
  wenkai: () => import("@fontsource/lxgw-wenkai/index.css"),
};

/**
 * Dynamically load optional catalog fonts only when the active theme/font needs them,
 * keeping initial render-blocking CSS lean without bundling 200KB+ of unused @font-face rules.
 */
export function ensureCatalogFont(font?: string | null): void {
  if (!font || font === "geist" || font === "system" || font === "plex-mono") return;
  const key = font === "editorial" || font === "serif" ? "noto-serif" : font;
  if (loaded.has(key)) return;
  const loader = FONT_IMPORTERS[key];
  if (!loader) return;
  loaded.add(key);
  loader().catch(() => {
    loaded.delete(key);
  });
}

/** Warm Noto Sans SC lazily during idle time after first paint. */
export function prefetchDefaultCjkFont(): void {
  if (typeof window === "undefined" || loaded.has("noto-sans")) return;
  const run = () => ensureCatalogFont("noto-sans");
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 2000 });
  } else {
    window.setTimeout(run, 1200);
  }
}
