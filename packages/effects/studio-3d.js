// 2026 Three.js / WebGPU / TresJS / Blender-to-Web Studio Bridge (Zero Runtime Dependencies)
// Encodes curated PBR studio lighting rigs, optical glass material parameters,
// and Blender -> glTF-Transform -> R3F/TresJS/SparkJS export profiles aligned with OHLao Craft UI themes.

// Token exception: 3D scene lighting/material palette. These are artistic
// scene parameters consumed by Three.js/R3F/TresJS (hex strings), not UI
// usage colors, so they do not follow var(--ui-*). Repeated values are
// named once; the rest live only in the preset table below.
const STUDIO_3D_PALETTE = Object.freeze({
  white: "#ffffff",
  obsidian: "#0a0c10",
  quietStudioDark: "#0E1117",
});

export const STUDIO_3D_LIGHTING_PRESETS = Object.freeze({
  "quiet-studio": Object.freeze({
    id: "quiet-studio",
    themeAlignment: "ink",
    background: "#FAFAFB",
    toneMapping: "AgX",
    exposure: 1.05,
    environmentIntensity: 0.85,
    camera: Object.freeze({ fov: 36, near: 0.1, far: 100, position: Object.freeze([0, 1.15, 4.4]), dampingFactor: 0.06 }),
    lights: Object.freeze([
      Object.freeze({ role: "key", type: "directional", color: "#fffaf2", intensity: 2.2, position: Object.freeze([4.5, 6.0, 5.0]), castShadow: true }),
      Object.freeze({ role: "fill", type: "directional", color: "#e8f1ff", intensity: 0.85, position: Object.freeze([-4.0, 2.5, 3.0]), castShadow: false }),
      Object.freeze({ role: "rim", type: "directional", color: STUDIO_3D_PALETTE.white, intensity: 1.1, position: Object.freeze([0, 4.2, -5.0]), castShadow: false }),
    ]),
    material: Object.freeze({
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.0,
    }),
  }),
  "obsidian-rim": Object.freeze({
    id: "obsidian-rim",
    themeAlignment: "frost-gold",
    background: STUDIO_3D_PALETTE.obsidian,
    toneMapping: "ACESFilmic",
    exposure: 1.12,
    environmentIntensity: 0.65,
    camera: Object.freeze({ fov: 34, near: 0.1, far: 100, position: Object.freeze([0.3, 1.0, 4.2]), dampingFactor: 0.05 }),
    lights: Object.freeze([
      Object.freeze({ role: "key", type: "directional", color: "#f4f7ff", intensity: 1.9, position: Object.freeze([3.8, 5.5, 4.2]), castShadow: true }),
      Object.freeze({ role: "rim", type: "spot", color: "#e8c882", intensity: 3.1, position: Object.freeze([-3.6, 3.8, -4.4]), castShadow: false }),
      Object.freeze({ role: "fill", type: "hemisphere", color: "#2b3245", groundColor: STUDIO_3D_PALETTE.obsidian, intensity: 0.55 }),
    ]),
    material: Object.freeze({
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
    }),
  }),
  "liquid-refraction": Object.freeze({
    id: "liquid-refraction",
    themeAlignment: "liquid",
    background: "#F5F7FB",
    toneMapping: "AgX",
    exposure: 1.08,
    environmentIntensity: 1.15,
    camera: Object.freeze({ fov: 38, near: 0.1, far: 100, position: Object.freeze([0, 0.8, 4.0]), dampingFactor: 0.055 }),
    lights: Object.freeze([
      Object.freeze({ role: "key", type: "rectArea", color: STUDIO_3D_PALETTE.white, intensity: 3.0, position: Object.freeze([0, 4.5, 3.5]), width: 6, height: 3 }),
      Object.freeze({ role: "rim", type: "directional", color: "#cce4ff", intensity: 1.4, position: Object.freeze([-3.5, 2.0, -3.5]), castShadow: false }),
    ]),
    material: Object.freeze({
      transmission: 0.96,
      ior: 1.45,
      thickness: 1.2,
      roughness: 0.06,
      chromaticAberration: 0.035,
      specularIntensity: 1.0,
      attenuationDistance: 2.5,
      attenuationColor: "#eef6ff",
    }),
  }),
  "editorial-paper": Object.freeze({
    id: "editorial-paper",
    themeAlignment: "paper",
    background: "#FBF8F3",
    toneMapping: "AgX",
    exposure: 1.0,
    environmentIntensity: 0.75,
    camera: Object.freeze({ fov: 35, near: 0.1, far: 100, position: Object.freeze([0, 1.3, 4.6]), dampingFactor: 0.065 }),
    lights: Object.freeze([
      Object.freeze({ role: "key", type: "directional", color: "#fff3de", intensity: 2.0, position: Object.freeze([5.0, 5.5, 4.0]), castShadow: true }),
      Object.freeze({ role: "fill", type: "hemisphere", color: "#faf6ef", groundColor: "#e2a88a", intensity: 0.75 }),
    ]),
    material: Object.freeze({
      roughness: 0.76,
      metalness: 0.02,
      sheen: 0.45,
      sheenRoughness: 0.65,
      envMapIntensity: 0.7,
    }),
  }),
});

export const BLENDER_EXPORT_PROFILES = Object.freeze({
  "hero-product": Object.freeze({
    id: "hero-product",
    format: "glb",
    maxTriangles: 80000,
    maxTexturePx: 2048,
    geometryCompression: "meshopt",
    textureCompression: "ktx2",
    ktx2Mode: "uastc",
    targetPayloadKb: 1800,
    pipelineSteps: Object.freeze(["weld", "dedup", "instance", "meshopt", "ktx2"]),
    cliRecipe: "npx @gltf-transform/cli optimize input.glb output.glb --compress meshopt --texture-compress ktx2 --texture-size 2048",
  }),
  "interactive-scene": Object.freeze({
    id: "interactive-scene",
    format: "glb",
    maxTriangles: 150000,
    maxTexturePx: 1024,
    geometryCompression: "meshopt",
    textureCompression: "ktx2",
    ktx2Mode: "etc1s",
    targetPayloadKb: 3500,
    pipelineSteps: Object.freeze(["prune", "weld", "dedup", "instance", "meshopt", "ktx2"]),
    cliRecipe: "npx @gltf-transform/cli optimize scene.glb scene.opt.glb --compress meshopt --texture-compress ktx2 --texture-size 1024",
  }),
  "gaussian-splat": Object.freeze({
    id: "gaussian-splat",
    format: "spz",
    renderer: "sparkjs",
    maxSplatsDesktop: 650000,
    maxSplatsMobile: 250000,
    targetPayloadKb: 4500,
    pipelineSteps: Object.freeze(["crop-bounds", "prune-alpha", "quantize-spz", "progressive-lod"]),
    cliRecipe: "Export cleaned .ply from Postshot/Blender -> compress to .spz -> load via @sparkjsdev/spark SplatMesh in Three.js",
  }),
});

/**
 * SSR-safe runtime detection for WebGPU vs WebGL2 vs Canvas2D fallback.
 */
export function detectWebGpuSupport(nav = typeof navigator !== "undefined" ? navigator : undefined, doc = typeof document !== "undefined" ? document : undefined) {
  const webgpu = Boolean(nav && typeof nav === "object" && "gpu" in nav && nav.gpu);
  let webgl2 = false;
  if (doc && typeof doc.createElement === "function") {
    try {
      const canvas = doc.createElement("canvas");
      webgl2 = Boolean(canvas?.getContext?.("webgl2"));
    } catch {
      webgl2 = false;
    }
  }
  const preferredRenderer = webgpu ? "webgpu" : webgl2 ? "webgl2" : "canvas2d";
  return { webgpu, webgl2, preferredRenderer };
}

/**
 * Resolve a framework-agnostic Three.js / R3F / TresJS studio scene configuration
 * with automatic device-tier DPR clamping and prefers-reduced-motion awareness.
 */
export function resolveStudio3DSceneConfig(preset = "quiet-studio", options = {}) {
  const base = STUDIO_3D_LIGHTING_PRESETS[preset] || STUDIO_3D_LIGHTING_PRESETS["quiet-studio"];
  const caps = options.capabilities || detectWebGpuSupport();
  const reducedMotion =
    options.reducedMotion ??
    (typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const mem = Number.isFinite(options.deviceMemory)
    ? options.deviceMemory
    : typeof navigator !== "undefined" && Number.isFinite(navigator.deviceMemory)
      ? navigator.deviceMemory
      : 8;
  const cores = Number.isFinite(options.hardwareConcurrency)
    ? options.hardwareConcurrency
    : typeof navigator !== "undefined" && Number.isFinite(navigator.hardwareConcurrency)
      ? navigator.hardwareConcurrency
      : 8;

  const lowPower = mem <= 4 || cores <= 4 || options.lowPower === true;
  const maxDpr = lowPower ? 1.25 : 2;
  const background =
    typeof options.background === "string" && options.background
      ? options.background
      : options.mode === "dark" && base.id === "quiet-studio"
        ? STUDIO_3D_PALETTE.quietStudioDark
        : base.background;

  return {
    preset: base.id,
    themeAlignment: base.themeAlignment,
    reducedMotion: Boolean(reducedMotion),
    lowPower,
    renderer: {
      preferred: caps.preferredRenderer,
      webgpu: Boolean(caps.webgpu),
      webgl2: Boolean(caps.webgl2),
      antialias: !lowPower,
      dpr: [1, maxDpr],
      toneMapping: options.toneMapping || base.toneMapping,
      exposure: Number.isFinite(options.exposure) ? options.exposure : base.exposure,
      powerPreference: lowPower ? "low-power" : "high-performance",
      frameloop: reducedMotion ? "demand" : "always",
    },
    background,
    environmentIntensity: Number.isFinite(options.environmentIntensity)
      ? options.environmentIntensity
      : base.environmentIntensity,
    camera: { ...base.camera, ...(options.camera || {}) },
    lights: base.lights.map((l) => ({ ...l })),
    material: { ...base.material, ...(options.material || {}) },
  };
}

/**
 * Closed-loop AI 3D modeling & WebGL2 runtime QA gates.
 * Encodes scene-data verification, parts-first planning, render self-review,
 * multi-viewport checks, and strict asset/frame budgets with zero runtime deps.
 */
export const STUDIO_3D_QA_GATES = Object.freeze({
  workflowSteps: Object.freeze([
    "inspect-scene-metrics",
    "lock-reference-and-parts-json",
    "single-part-render-critic-loop",
    "backup-source-before-mutation",
  ]),
  viewports: Object.freeze([
    Object.freeze({ id: "compact-desktop", width: 1280, height: 680 }),
    Object.freeze({ id: "desktop", width: 1440, height: 900 }),
    Object.freeze({ id: "mobile", width: 390, height: 844 }),
  ]),
  runtimeBudgets: Object.freeze({
    minFpsDesktop: 60,
    maxDrawCallsInteractive: 120,
    maxActiveWebGlContexts: 2,
    requireReducedMotionDemandLoop: true,
    requireAssetIntegrityHash: true,
  }),
});

/**
 * Validate exported 3D asset & runtime scene metrics against a Blender export profile
 * and STUDIO_3D_QA_GATES budgets before shipping to production.
 */
export function validateStudio3DMetrics(metrics = {}, profileId = "hero-product") {
  const profile = BLENDER_EXPORT_PROFILES[profileId];
  if (!profile) {
    return {
      ok: false,
      profile: String(profileId),
      checkedMetrics: [],
      violations: [
        {
          metric: "profile",
          actual: String(profileId),
          limit: Object.keys(BLENDER_EXPORT_PROFILES).join("|"),
          message: `Unknown Blender export profile: ${profileId}`,
        },
      ],
    };
  }

  const checkedMetrics = [];
  const violations = [];
  const checkMax = (metric, actual, limit, unit) => {
    if (!Number.isFinite(actual) || !Number.isFinite(limit)) return;
    checkedMetrics.push(metric);
    if (actual > limit) {
      violations.push({
        metric,
        actual,
        limit,
        message: `${metric} (${actual}${unit}) exceeds ${profile.id} budget (${limit}${unit}).`,
      });
    }
  };

  checkMax("payloadKb", metrics.payloadKb, profile.targetPayloadKb, " KB");
  checkMax("triangles", metrics.triangles, profile.maxTriangles, " tris");
  checkMax("maxTexturePx", metrics.maxTexturePx, profile.maxTexturePx, " px");
  checkMax("splatsDesktop", metrics.splatsDesktop, profile.maxSplatsDesktop, " splats");
  checkMax("splatsMobile", metrics.splatsMobile, profile.maxSplatsMobile, " splats");
  checkMax("drawCalls", metrics.drawCalls, STUDIO_3D_QA_GATES.runtimeBudgets.maxDrawCallsInteractive, "");
  checkMax("activeWebGlContexts", metrics.activeWebGlContexts, STUDIO_3D_QA_GATES.runtimeBudgets.maxActiveWebGlContexts, "");

  if (Number.isFinite(metrics.fps)) {
    checkedMetrics.push("fps");
    const minFps = STUDIO_3D_QA_GATES.runtimeBudgets.minFpsDesktop;
    if (metrics.fps < minFps) {
      violations.push({
        metric: "fps",
        actual: metrics.fps,
        limit: minFps,
        message: `fps (${metrics.fps}) is below desktop budget (${minFps} fps).`,
      });
    }
  }

  if (metrics.hasPartsSpec === false) {
    checkedMetrics.push("hasPartsSpec");
    violations.push({
      metric: "hasPartsSpec",
      actual: false,
      limit: true,
      message: "Structured parts.json / reference spec is missing before geometry generation.",
    });
  }

  if (metrics.renderVerified === false) {
    checkedMetrics.push("renderVerified");
    violations.push({
      metric: "renderVerified",
      actual: false,
      limit: true,
      message: "Actual rendered output has not passed visual self-review.",
    });
  }

  return {
    ok: violations.length === 0,
    profile: profile.id,
    checkedMetrics,
    violations,
  };
}
