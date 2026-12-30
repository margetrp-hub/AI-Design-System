import test from "node:test";
import assert from "node:assert/strict";
import {
  observeActivity,
  mountCharacters,
  trackDualSpringIndicator,
  trackFolderTabsIndicator,
  observeScrollCollapse,
  observeSmartHeader,
  quinticEaseOut,
  springOvershoot,
  sampleRoundedRectPerimeter,
  computeVernierTick,
  sampleLissajous,
  mountLiquidGlassDock,
  mountOpticalCommandBar,
  mountMagneticVernier,
  mountOrbitalMagnifier,
  mountLiquidMorphButton,
  mountGyroResonator,
  bayerThreshold4x4,
  bayerThreshold8x8,
  mountDitherCanvas,
  computeProgressiveBlurLayers,
  splitSlotCharacters,
  clampDialValue,
  valueToDialAngle,
  dialAngleToValue,
  tokenizeTagline,
  computeWordRevealOpacities,
  observeTaglineProgress,
  startSafeViewTransition,
  stepAnalyticSpring,
  createAnalyticSpring,
  attachLiquidPress,
  computeLiquidBevelProfile,
  computeNiceAxisTicks,
  computeBulletLayout,
  computeProportionLayout,
  computeBarChartLayout,
  computeTrendChartLayout,
  TACTILE_SOUND_PROFILES,
  createTactileSoundController,
  observeFluidHeight,
  HAPTIC_PATTERNS,
  triggerHaptic,
  computeMorphTextTokens,
  STUDIO_3D_LIGHTING_PRESETS,
  BLENDER_EXPORT_PROFILES,
  STUDIO_3D_QA_GATES,
  detectWebGpuSupport,
  resolveStudio3DSceneConfig,
  validateStudio3DMetrics,
  buildLiquidLensDataUrl,
  buildLiquidLensMaps,
} from "../packages/effects/index.js";

function createFakeDomEnv() {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevRAF = globalThis.requestAnimationFrame;
  const prevCAF = globalThis.cancelAnimationFrame;
  const prevRO = globalThis.ResizeObserver;
  const prevMO = globalThis.MutationObserver;
  const prevIO = globalThis.IntersectionObserver;

  let nextId = 1;
  const rafQueue = new Map();
  let now = 0;
  const docListeners = new Map();
  const winListeners = new Map();
  let hidden = false;
  let reducedMotion = false;
  const ioInstances = [];
  const moInstances = [];

  const addListener = (map, type, fn) => {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
  };
  const removeListener = (map, type, fn) => {
    map.get(type)?.delete(fn);
  };

  class FakeElement {
    constructor(tag = "div") {
      this.tagName = tag.toUpperCase();
      this.dataset = {};
      this.children = [];
      this.isConnected = true;
      this.scrollLeft = 0;
      this.scrollTop = 0;
      this.offsetLeft = 0;
      this.offsetParent = null;
      this._rect = { left: 0, top: 0, width: 200, height: 40 };
      this._attrs = new Map();
      this._listeners = new Map();
      this.style = {
        _props: new Map(),
        setProperty: (k, v) => this.style._props.set(k, String(v)),
        getPropertyValue: (k) => this.style._props.get(k) ?? "",
        removeProperty: (k) => this.style._props.delete(k),
      };
    }
    setAttribute(k, v) {
      this._attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this._attrs.get(k) ?? null;
    }
    hasAttribute(k) {
      return this._attrs.has(k);
    }
    replaceChildren(...nodes) {
      this.children = [...nodes];
    }
    getContext(kind) {
      if (kind !== "2d") return null;
      const noop = () => {};
      const grad = { addColorStop: noop };
      return {
        setTransform: noop,
        fillRect: noop,
        clearRect: noop,
        beginPath: noop,
        closePath: noop,
        moveTo: noop,
        lineTo: noop,
        arc: noop,
        arcTo: noop,
        stroke: noop,
        fill: noop,
        save: noop,
        restore: noop,
        translate: noop,
        scale: noop,
        clip: noop,
        drawImage: noop,
        fillText: noop,
        createRadialGradient: () => grad,
        createLinearGradient: () => grad,
      };
    }
    append(...nodes) {
      for (const n of nodes) this.children.push(n);
    }
    remove() {
      this.isConnected = false;
    }
    getBoundingClientRect() {
      return this._rect;
    }
    addEventListener(type, fn) {
      addListener(this._listeners, type, fn);
    }
    removeEventListener(type, fn) {
      removeListener(this._listeners, type, fn);
    }
    querySelectorAll() {
      return this.children;
    }
    querySelector() {
      return this.children.find(
        (c) =>
          c.getAttribute("data-state") === "active" ||
          c.getAttribute("aria-selected") === "true" ||
          c.getAttribute("aria-current") === "page",
      ) ?? null;
    }
  }

  globalThis.document = {
    get hidden() {
      return hidden;
    },
    documentElement: { scrollTop: 0 },
    createElement: (tag) => new FakeElement(tag),
    addEventListener: (type, fn) => addListener(docListeners, type, fn),
    removeEventListener: (type, fn) => removeListener(docListeners, type, fn),
  };

  globalThis.window = {
    scrollY: 0,
    devicePixelRatio: 1,
    matchMedia: () => ({
      get matches() {
        return reducedMotion;
      },
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: (type, fn) => addListener(winListeners, type, fn),
    removeEventListener: (type, fn) => removeListener(winListeners, type, fn),
  };

  globalThis.requestAnimationFrame = (fn) => {
    const id = nextId++;
    rafQueue.set(id, fn);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  globalThis.MutationObserver = class {
    constructor(cb) {
      this.cb = cb;
      moInstances.push(this);
    }
    observe() {}
    disconnect() {}
    trigger() {
      this.cb([]);
    }
  };
  globalThis.IntersectionObserver = class {
    constructor(cb) {
      this.cb = cb;
      ioInstances.push(this);
    }
    observe() {}
    disconnect() {}
    trigger(entries) {
      this.cb(entries);
    }
  };

  return {
    FakeElement,
    get rafCount() {
      return rafQueue.size;
    },
    stepFrame(dtMs = 16) {
      now += dtMs;
      const entries = [...rafQueue.entries()];
      rafQueue.clear();
      for (const [, cb] of entries) cb(now);
    },
    setHidden(val) {
      hidden = val;
      for (const fn of docListeners.get("visibilitychange") ?? []) fn();
    },
    dispatchWindow(type, event) {
      for (const fn of winListeners.get(type) ?? []) fn(event);
    },
    ioInstances,
    moInstances,
    winListeners,
    docListeners,
    restore() {
      globalThis.window = prevWindow;
      globalThis.document = prevDocument;
      globalThis.requestAnimationFrame = prevRAF;
      globalThis.cancelAnimationFrame = prevCAF;
      globalThis.ResizeObserver = prevRO;
      globalThis.MutationObserver = prevMO;
      globalThis.IntersectionObserver = prevIO;
    },
  };
}

test("observeActivity handles empty IntersectionObserver entries and missing matchMedia safely", () => {
  const env = createFakeDomEnv();
  try {
    const host = new env.FakeElement();
    const states = [];
    const stop = observeActivity(host, (v) => states.push(v));
    assert.deepEqual(states, [true]);
    env.ioInstances[0].trigger([]);
    assert.deepEqual(states, [true]);
    env.ioInstances[0].trigger([{ isIntersecting: false }]);
    assert.deepEqual(states, [true, false]);
    stop();

    globalThis.window.matchMedia = undefined;
    const states2 = [];
    const stop2 = observeActivity(host, (v) => states2.push(v));
    assert.deepEqual(states2, [true]);
    stop2();
  } finally {
    env.restore();
  }
});

test("trackDualSpringIndicator converges cleanly without leaking idle RAF loops", () => {
  const env = createFakeDomEnv();
  try {
    const host = new env.FakeElement();
    const tab1 = new env.FakeElement("button");
    tab1.setAttribute("data-state", "active");
    tab1._rect = { left: 0, top: 0, width: 60, height: 36 };
    const tab2 = new env.FakeElement("button");
    tab2._rect = { left: 80, top: 0, width: 90, height: 36 };
    host.children.push(tab1, tab2);

    const stop = trackDualSpringIndicator(host, { leadingDamping: 0, trailingDamping: 0 });
    assert.equal(env.rafCount, 0);
    assert.equal(host.style.getPropertyValue("--ui-tab-indicator-x"), "0.00px");
    assert.equal(host.style.getPropertyValue("--ui-tab-indicator-w"), "60.00px");

    tab1.setAttribute("data-state", "inactive");
    tab2.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(env.rafCount, 1);

    // Even with extreme low damping clamped, MAX_SPRING_FRAMES bounds the loop cleanly.
    for (let i = 0; i < 250 && env.rafCount > 0; i++) {
      env.stepFrame(16);
    }
    assert.equal(env.rafCount, 0);
    assert.equal(host.style.getPropertyValue("--ui-tab-indicator-x"), "80.00px");
    assert.equal(host.style.getPropertyValue("--ui-tab-indicator-w"), "90.00px");

    // Switching back and hiding the tab snaps immediately and cancels pending RAF.
    tab2.setAttribute("data-state", "inactive");
    tab1.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(env.rafCount, 1);
    env.setHidden(true);
    assert.equal(env.rafCount, 0);
    assert.equal(host.style.getPropertyValue("--ui-tab-indicator-x"), "0.00px");

    // Disconnecting host stops RAF in flight.
    env.setHidden(false);
    tab1.setAttribute("data-state", "inactive");
    tab2.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(env.rafCount, 1);
    host.isConnected = false;
    env.stepFrame(16);
    assert.equal(env.rafCount, 0);

    stop();
    assert.equal(env.docListeners.get("visibilitychange")?.size ?? 0, 0);
  } finally {
    env.restore();
  }
});

test("trackFolderTabsIndicator measures sub-pixel flank widths and swaps asymmetric 240ms/420ms durations by direction", () => {
  const env = createFakeDomEnv();
  try {
    const host = new env.FakeElement();
    host._rect = { left: 10, top: 0, width: 320.5, height: 42 };
    host.scrollWidth = 320.5;
    const t1 = new env.FakeElement("button");
    t1.setAttribute("data-state", "active");
    t1._rect = { left: 10, top: 0, width: 80.25, height: 42 };
    const t2 = new env.FakeElement("button");
    t2._rect = { left: 90.25, top: 0, width: 104.5, height: 42 };
    const t3 = new env.FakeElement("button");
    t3._rect = { left: 194.75, top: 0, width: 125.75, height: 42 };
    host.children.push(t1, t2, t3);

    const stop = trackFolderTabsIndicator(host);
    // Initial mount snaps instantly without flash transition and preserves sub-pixel decimals
    assert.equal(host.dataset.folderReady, "true");
    assert.equal(host.dataset.folderEdgeLeft, "true");
    assert.equal(host.dataset.folderEdgeRight, undefined);
    assert.equal(host.style.getPropertyValue("--ui-folder-left-w"), "0.00px");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-w"), "240.25px");
    assert.equal(host.style.getPropertyValue("--ui-folder-left-dur"), "0ms");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-dur"), "0ms");

    // Next frame enables CSS transitions
    env.stepFrame(16);
    assert.equal(host.dataset.folderAnimated, "true");

    // Switch right (t1 -> t2): right flank leads (240ms), left flank trails (420ms)
    t1.setAttribute("data-state", "inactive");
    t2.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(host.style.getPropertyValue("--ui-folder-left-w"), "80.25px");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-w"), "135.75px");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-dur"), "240ms");
    assert.equal(host.style.getPropertyValue("--ui-folder-left-dur"), "420ms");
    assert.equal(host.dataset.folderEdgeLeft, undefined);
    assert.equal(host.dataset.folderEdgeRight, undefined);

    // Switch right to last tab (t2 -> t3): right edge touches boundary
    t2.setAttribute("data-state", "inactive");
    t3.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(host.style.getPropertyValue("--ui-folder-left-w"), "184.75px");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-w"), "10.00px");
    assert.equal(host.dataset.folderEdgeRight, undefined);

    // Snap last tab flush to right edge of host (left=194.75, width=135.75 -> right=330.5 == host right)
    t3._rect = { left: 194.75, top: 0, width: 135.75, height: 42 };
    env.moInstances[0].trigger();
    assert.equal(host.style.getPropertyValue("--ui-folder-right-w"), "0.00px");
    assert.equal(host.dataset.folderEdgeRight, "true");

    // Switch left (t3 -> t1): durations swap — left leads (240ms), right trails (420ms)
    t3.setAttribute("data-state", "inactive");
    t1.setAttribute("data-state", "active");
    env.moInstances[0].trigger();
    assert.equal(host.style.getPropertyValue("--ui-folder-left-dur"), "240ms");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-dur"), "420ms");
    assert.equal(host.dataset.folderEdgeLeft, "true");

    stop();
    assert.equal(host.dataset.folderReady, undefined);
    assert.equal(host.dataset.folderAnimated, undefined);
    assert.equal(host.style.getPropertyValue("--ui-folder-left-w"), "");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-w"), "");
    assert.equal(host.style.getPropertyValue("--ui-folder-left-dur"), "");
    assert.equal(host.style.getPropertyValue("--ui-folder-right-dur"), "");
  } finally {
    env.restore();
  }
});

test("mountCharacters coalesces same-frame pointermove RAFs and cleans up on destroy", () => {
  const env = createFakeDomEnv();
  try {
    const host = new env.FakeElement();
    const handle = mountCharacters(host);
    env.dispatchWindow("pointermove", { clientX: 20, clientY: 10, pointerType: "mouse" });
    env.dispatchWindow("pointermove", { clientX: 150, clientY: 30, pointerType: "mouse" });
    assert.equal(env.rafCount, 1);
    env.stepFrame(16);
    assert.equal(env.rafCount, 0);
    assert.notEqual(host.style.getPropertyValue("--look-x"), "0px");
    handle.destroy();
    assert.equal(env.winListeners.get("pointermove")?.size ?? 0, 0);
    assert.equal(env.winListeners.get("blur")?.size ?? 0, 0);
  } finally {
    env.restore();
  }
});

test("observeScrollCollapse and observeSmartHeader cancel pending RAFs on cleanup", () => {
  const env = createFakeDomEnv();
  try {
    const header = new env.FakeElement("header");
    const scroller = new env.FakeElement("div");
    const stopCollapse = observeScrollCollapse(header, { scrollContainer: scroller, threshold: 100 });
    const stopSmart = observeSmartHeader(header, { scrollContainer: scroller, delta: 10, topOffset: 50 });

    scroller.scrollTop = 80;
    for (const fn of scroller._listeners.get("scroll") ?? []) fn();
    assert.equal(env.rafCount, 2);

    stopCollapse();
    stopSmart();
    assert.equal(env.rafCount, 0);
    assert.equal(scroller._listeners.get("scroll")?.size ?? 0, 0);
  } finally {
    env.restore();
  }
});

test("optical math helpers validate arc-length perimeter, Gaussian vernier ticks, and Lissajous loop", () => {
  assert.equal(quinticEaseOut(0), 0);
  assert.equal(quinticEaseOut(1), 1);
  assert.ok(quinticEaseOut(0.5) > 0.9);
  assert.ok(springOvershoot(0.32) > 0.95);

  const p0 = sampleRoundedRectPerimeter(200, 50, 12, 0);
  const pMid = sampleRoundedRectPerimeter(200, 50, 12, 0.5);
  assert.ok(Math.abs(p0.x - 12) < 1e-6 && Math.abs(p0.y) < 1e-6);
  assert.ok(Math.abs(pMid.x - 188) < 1e-4 && Math.abs(pMid.y - 50) < 1e-4);

  const centerTick = computeVernierTick(0);
  const sideTick = computeVernierTick(0.06);
  assert.equal(centerTick.weight, 1);
  assert.equal(centerTick.pushOffset, 0);
  assert.ok(sideTick.pushOffset > 0);
  assert.ok(sideTick.brightness < centerTick.brightness);

  const startLoop = sampleLissajous(0);
  const endLoop = sampleLissajous(1);
  assert.ok(Math.abs(startLoop.x - endLoop.x) < 1e-9);
  assert.ok(Math.abs(startLoop.y - endLoop.y) < 1e-9);
});

test("all 6 optical & zero-GC mount helpers degrade safely without WebGL2 and clean up RAFs on destroy", () => {
  const env = createFakeDomEnv();
  try {
    const mounts = [
      mountLiquidGlassDock,
      mountOpticalCommandBar,
      mountMagneticVernier,
      mountOrbitalMagnifier,
      mountLiquidMorphButton,
      mountGyroResonator,
    ];
    const handles = [];
    for (const mount of mounts) {
      const host = new env.FakeElement();
      host._rect = { left: 0, top: 0, width: 320, height: 196 };
      const handle = mount(host);
      assert.ok(host.children.length === 1);
      assert.ok(host.dataset.optical);
      handles.push(handle);
    }

    env.stepFrame(16);
    handles[0].select(2);
    handles[1].nextBeat();
    handles[2].setFocalMm(50);
    handles[4].trigger();
    env.stepFrame(16);

    for (const handle of handles) {
      handle.update({ paused: true });
      handle.destroy();
    }
    assert.equal(env.rafCount, 0);
  } finally {
    env.restore();
  }
});

test("craft batch-2 math helpers validate Bayer matrices, progressive blur, slot counter, rotary dial, and tagline reveal", () => {
  const set4 = new Set();
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const v = bayerThreshold4x4(x, y);
      assert.ok(v > 0 && v < 1);
      set4.add(v);
    }
  }
  assert.equal(set4.size, 16);

  const set8 = new Set();
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const v = bayerThreshold8x8(x, y);
      assert.ok(v > 0 && v < 1);
      set8.add(v);
    }
  }
  assert.equal(set8.size, 64);

  const layers = computeProgressiveBlurLayers(24, 5, "bottom");
  assert.equal(layers.length, 5);
  assert.equal(layers[4].blurPx, 24);
  assert.ok(layers[0].blurPx < layers[1].blurPx && layers[1].blurPx < layers[2].blurPx);
  assert.match(layers[0].maskImage, /to bottom/);
  assert.match(computeProgressiveBlurLayers(16, 4, "top")[0].maskImage, /to top/);

  const slotA = splitSlotCharacters(999, 0, "$", "");
  const slotB = splitSlotCharacters(1000, 0, "$", "");
  assert.equal(slotA.formatted, "$999");
  assert.equal(slotB.formatted, "$1,000");
  const keysA = slotA.tokens.filter((t) => t.kind === "digit").map((t) => t.key);
  const keysB = slotB.tokens.filter((t) => t.kind === "digit").map((t) => t.key);
  assert.deepEqual(keysA, ["int-2", "int-1", "int-0"]);
  assert.deepEqual(keysB, ["int-3", "int-2", "int-1", "int-0"]);

  const slotNeg = splitSlotCharacters(-42.5, 2, "", "%");
  assert.equal(slotNeg.formatted, "-42.50%");

  const slotUsd = splitSlotCharacters(1284.5, 0, "", "", { style: "currency", currency: "USD" }, "en-US");
  assert.equal(slotUsd.formatted, "$1,284.50");
  assert.equal(slotUsd.tokens.filter((t) => t.kind === "digit").length, 6);

  const slotCompact = splitSlotCharacters(4820000, 0, "", "", { notation: "compact", maximumFractionDigits: 2 }, "en-US");
  assert.equal(slotCompact.formatted, "4.82M");
  assert.equal(slotCompact.tokens.some((t) => t.kind === "suffix" && t.char === "M"), true);

  assert.equal(valueToDialAngle(0, 0, 100), -135);
  assert.equal(valueToDialAngle(50, 0, 100), 0);
  assert.equal(valueToDialAngle(100, 0, 100), 135);
  assert.equal(dialAngleToValue(-135, 0, 100, 5), 0);
  assert.equal(dialAngleToValue(0, 0, 100, 5), 50);
  assert.equal(dialAngleToValue(135, 0, 100, 5), 100);
  assert.equal(clampDialValue(23.6, 0, 100, 0.5), 23.5);

  const enWords = tokenizeTagline("Optical precision in motion");
  assert.equal(enWords.length, 4);
  const zhWords = tokenizeTagline("为精密光学与直觉交互而造");
  assert.equal(zhWords.length, 6);

  assert.deepEqual(computeWordRevealOpacities(4, 0, false), [0.28, 0.28, 0.28, 0.28]);
  assert.deepEqual(computeWordRevealOpacities(4, 1, false), [1, 1, 1, 1]);
  assert.deepEqual(computeWordRevealOpacities(4, 0.2, true), [1, 1, 1, 1]);
  const mid = computeWordRevealOpacities(5, 0.45, false);
  assert.ok(mid[0] > mid[4]);
});

test("mountDitherCanvas and observeTaglineProgress degrade cleanly and leave zero idle RAFs", () => {
  const env = createFakeDomEnv();
  try {
    const ditherHost = new env.FakeElement();
    ditherHost._rect = { left: 0, top: 0, width: 320, height: 196 };
    const dither = mountDitherCanvas(ditherHost, { mode: "bayer", color: "#38bdf8" });
    assert.equal(ditherHost.dataset.renderer, "canvas2d");
    assert.equal(ditherHost.children.length, 1);

    env.stepFrame(16);
    dither.update({ mode: "halftone", intensity: 1.2 });
    env.stepFrame(16);

    dither.update({ paused: true });
    assert.equal(env.rafCount, 0);
    dither.destroy();
    assert.equal(env.rafCount, 0);

    globalThis.window.innerHeight = 900;
    const tagHost = new env.FakeElement("p");
    tagHost._rect = { left: 0, top: 450, width: 600, height: 60 };
    const progresses = [];
    const stopTag = observeTaglineProgress(tagHost, (p) => progresses.push(p));
    assert.ok(progresses.length >= 1);

    const tagIo = env.ioInstances[env.ioInstances.length - 1];
    tagIo.trigger([{ isIntersecting: true }]);
    env.dispatchWindow("scroll");
    env.dispatchWindow("scroll");
    assert.equal(env.rafCount, 1);
    env.stepFrame(16);
    assert.equal(env.rafCount, 0);

    tagIo.trigger([{ isIntersecting: false }]);
    assert.equal(env.winListeners.get("scroll")?.size ?? 0, 0);
    stopTag();
    assert.equal(env.rafCount, 0);
  } finally {
    env.restore();
  }
});

test("orbital magnifier scales long titles on 390px viewports and liquid morph button adapts to dark theme", () => {
  const env = createFakeDomEnv();
  try {
    const magHost = new env.FakeElement();
    magHost._rect = { left: 0, top: 0, width: 326, height: 196 };
    const origGetCtx = magHost.getContext;
    const fontsUsed = [];
    globalThis.document.createElement = (tag) => {
      const el = new env.FakeElement(tag);
      if (tag === "canvas") {
        el.getContext = (kind) => {
          const ctx = origGetCtx.call(el, kind);
          if (!ctx) return null;
          let curFont = "";
          Object.defineProperty(ctx, "font", {
            get: () => curFont,
            set: (v) => {
              curFont = v;
              fontsUsed.push(v);
            },
          });
          ctx.measureText = (txt) => ({ width: txt.length * 28 });
          return ctx;
        };
      }
      return el;
    };

    const mag = mountOrbitalMagnifier(magHost, { title: "LUMEN · TITANIUM" });
    assert.ok(
      fontsUsed.some((f) => {
        const m = /^600 (\d+)px/.exec(f);
        return m && Number(m[1]) < 36;
      }),
      `Expected scaled font < 36px on narrow canvas, saw: ${fontsUsed.join(" | ")}`,
    );
    mag.destroy();

    const morphHost = new env.FakeElement();
    morphHost._rect = { left: 0, top: 0, width: 320, height: 196 };
    let darkMode = true;
    morphHost.closest = () => (darkMode ? {} : null);
    const morph = mountLiquidMorphButton(morphHost, { phase: "deploy" });
    const themeMo = env.moInstances[env.moInstances.length - 1];
    darkMode = false;
    themeMo?.trigger();
    morph.update({ paused: true });
    morph.destroy();
    assert.equal(env.rafCount, 0);
  } finally {
    env.restore();
  }
});

test("startSafeViewTransition falls back safely and routes focus on completion", async () => {
  const env = createFakeDomEnv();
  try {
    let updated = 0;
    let focused = 0;
    const targetEl = { focus: () => { focused += 1; } };
    const noVt = startSafeViewTransition(() => {
      updated += 1;
    }, { focusTarget: targetEl });
    assert.equal(noVt, null);
    assert.equal(updated, 1);
    assert.equal(focused, 1);

    let vtCalled = 0;
    globalThis.document.startViewTransition = (cb) => {
      vtCalled += 1;
      cb();
      return { finished: Promise.resolve() };
    };
    startSafeViewTransition(() => {
      updated += 1;
    }, { focusTarget: targetEl });
    await Promise.resolve();
    assert.equal(vtCalled, 1);
    assert.equal(updated, 2);
    assert.equal(focused, 2);
  } finally {
    env.restore();
  }
});

test("observeActivity shares a single IntersectionObserver and cleans up all global listeners when stopped", () => {
  const env = createFakeDomEnv();
  try {
    let ioConstructions = 0;
    let unobservedCount = 0;
    let disconnectedCount = 0;
    const observedEls = new Set();

    globalThis.IntersectionObserver = class SharedFakeIO {
      constructor(cb) {
        ioConstructions += 1;
        this.cb = cb;
        env.ioInstances.push(this);
      }
      observe(el) {
        observedEls.add(el);
      }
      unobserve(el) {
        observedEls.delete(el);
        unobservedCount += 1;
      }
      disconnect() {
        observedEls.clear();
        disconnectedCount += 1;
      }
      trigger(entries) {
        this.cb(entries);
      }
    };

    const states = new Array(50).fill(true);
    const stops = [];
    const hosts = [];
    for (let i = 0; i < 50; i++) {
      const host = new env.FakeElement();
      hosts.push(host);
      stops.push(observeActivity(host, (v) => { states[i] = v; }));
    }

    assert.equal(ioConstructions, 1);
    assert.equal(env.docListeners.get("visibilitychange")?.size ?? 0, 1);
    assert.equal(observedEls.size, 50);

    env.ioInstances[0].trigger([{ target: hosts[3], isIntersecting: false }]);
    assert.equal(states[3], false);
    assert.equal(states[0], true);

    env.setHidden(true);
    assert.equal(states[0], false);
    env.setHidden(false);
    assert.equal(states[0], true);
    assert.equal(states[3], false);

    for (const stop of stops) stop();
    assert.equal(unobservedCount, 50);
    assert.equal(disconnectedCount, 1);
    assert.equal(env.docListeners.get("visibilitychange")?.size ?? 0, 0);
  } finally {
    env.restore();
  }
});

test("analytic spring three damping regimes, convex lens refraction LRU cache, and attachLiquidPress cleanup", () => {
  // 1. Underdamped / critical / overdamped analytical spring convergence
  for (const cfg of [
    { stiffness: 380, damping: 20, mass: 1 },
    { stiffness: 400, damping: 40, mass: 1 },
    { stiffness: 300, damping: 55, mass: 1 },
  ]) {
    const spring = createAnalyticSpring(0, cfg);
    spring.setTarget(1);
    for (let i = 0; i < 180 && !spring.isSettled(); i++) {
      spring.step(1 / 60);
    }
    assert.equal(spring.isSettled(), true);
    assert.equal(spring.value, 1);
  }
  const snapped = stepAnalyticSpring({ value: 0.9999, velocity: 0.001 }, 1, {}, 1 / 60);
  assert.equal(snapped.settled, true);

  // 2. Convex arc bevel profile & LRU cache
  assert.ok(computeLiquidBevelProfile(0) > computeLiquidBevelProfile(0.4));
  assert.equal(computeLiquidBevelProfile(1), 0);
  let canvasCreates = 0;
  const mockCreateCanvas = () => {
    canvasCreates += 1;
    return {
      width: 0,
      height: 0,
      getContext() {
        return {
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
          putImageData: () => {},
        };
      },
      toDataURL: () => `data:image/png;base64,MOCK${canvasCreates}`,
    };
  };
  const url1 = buildLiquidLensDataUrl({ width: 240, height: 64, radius: 18, createCanvas: mockCreateCanvas });
  const url2 = buildLiquidLensDataUrl({ width: 240, height: 64, radius: 18, createCanvas: mockCreateCanvas });
  assert.equal(url1, "data:image/png;base64,MOCK1");
  assert.equal(url2, url1);
  assert.equal(canvasCreates, 1);

  const maps1 = buildLiquidLensMaps({ width: 320, height: 46, radius: 23, density: 2, createCanvas: mockCreateCanvas });
  const maps2 = buildLiquidLensMaps({ width: 320, height: 46, radius: 23, density: 2, createCanvas: mockCreateCanvas });
  const mapsHighBend = buildLiquidLensMaps({ width: 320, height: 46, radius: 23, density: 2, bend: 1.45, createCanvas: mockCreateCanvas });
  const mapsZoom = buildLiquidLensMaps({ width: 320, height: 46, radius: 23, density: 2, zoom: 1.32, createCanvas: mockCreateCanvas });
  assert.ok(maps1 && typeof maps1.acrossUrl === "string" && typeof maps1.downUrl === "string" && typeof maps1.xyUrl === "string" && typeof maps1.rimUrl === "string");
  assert.ok(maps1.reach > 12 && maps1.reach <= 24, `expected pill reach in (12, 24], got ${maps1.reach}`);
  assert.equal(maps2, maps1);
  assert.ok(mapsHighBend && mapsHighBend.reach > maps1.reach, "bend > 1.0 should keep increasing reach");
  assert.ok(mapsZoom && mapsZoom.reach > maps1.reach, "zoom > 1.0 should increase reach and bypass base cache key");
  assert.equal(canvasCreates, 4);
  assert.equal(buildLiquidLensMaps({ width: 0, height: 46, createCanvas: mockCreateCanvas }), null);

  // 3. attachLiquidPress pointer/touch scaling and zero-leak cleanup
  const env = createFakeDomEnv();
  try {
    const host = new env.FakeElement("div");
    const detach = attachLiquidPress(host);
    assert.equal(host.dataset.interactive, "true");

    const fire = (type, eventObj) => {
      for (const fn of host._listeners.get(type) ?? []) fn(eventObj);
    };
    fire("pointerdown", { button: 0, pointerId: 1, pointerType: "mouse", clientX: 100, clientY: 20 });
    assert.equal(host.dataset.pressed, "true");
    fire("pointermove", { pointerId: 1, pointerType: "mouse", clientX: 140, clientY: 40 });
    for (let i = 0; i < 12; i++) env.stepFrame(16);
    const mouseScale = Number(host.style.getPropertyValue("--ui-press-scale"));
    assert.ok(mouseScale < 1 && mouseScale >= 0.98, `expected mouse press < 1, got ${mouseScale}`);
    fire("pointerup", { pointerId: 1 });

    fire("pointerdown", { button: 0, pointerId: 2, pointerType: "touch", clientX: 100, clientY: 20 });
    for (let i = 0; i < 12; i++) env.stepFrame(16);
    const touchScale = Number(host.style.getPropertyValue("--ui-press-scale"));
    assert.ok(touchScale > 1.01, `expected touch press > 1.01, got ${touchScale}`);

    detach();
    assert.equal(host.dataset.interactive, undefined);
    assert.equal(host.dataset.pressed, undefined);
    assert.equal(host.style.getPropertyValue("--ui-press-scale"), "");
    assert.equal(host._listeners.get("pointerdown")?.size ?? 0, 0);
  } finally {
    env.restore();
  }
});

test("2026 high-craft runtime: tactile micro-sound controller and Family-style fluid height observer degrade safely", () => {
  assert.deepEqual(Object.keys(TACTILE_SOUND_PROFILES).sort(), [
    "snap",
    "success",
    "tap",
    "toggle-off",
    "toggle-on",
    "undo",
  ]);
  const sound = createTactileSoundController({ enabled: false, volume: 0.6 });
  assert.equal(sound.isEnabled(), false);
  assert.equal(sound.play("tap"), false);
  sound.setEnabled(true);
  sound.setVolume(0.4);
  assert.equal(sound.getVolume(), 0.4);
  // In Node without AudioContext, play degrades gracefully to false without throwing
  assert.equal(sound.play("success"), false);
  sound.destroy();
  assert.equal(sound.isEnabled(), false);

  const styleMap = new Map();
  const container = {
    style: {
      set transition(v) { styleMap.set("transition", v); },
      set height(v) { styleMap.set("height", v); },
      set overflow(v) { styleMap.set("overflow", v); },
      removeProperty(k) { styleMap.delete(k); },
    },
  };
  const inner = { getBoundingClientRect: () => ({ height: 214.4 }), offsetHeight: 214 };
  const stop = observeFluidHeight(container, inner, { durationMs: 180 });
  assert.equal(styleMap.get("height"), "214.4px");
  stop();
  assert.equal(styleMap.has("height"), false);
  assert.equal(styleMap.has("transition"), false);
});

test("Wave-2 high-craft: Torph LCS morph text, Web Haptics, and Three.js/Blender 3D studio presets", () => {
  // 1. Torph-style LCS morph tokens preserve unchanged words and mark new words as enter
  const tokens = computeMorphTextTokens("Deploy to staging cluster", "Deploy to production cluster");
  const stayTexts = tokens.filter((t) => t.state === "stay").map((t) => t.text).join("");
  const enterTexts = tokens.filter((t) => t.state === "enter").map((t) => t.text);
  assert.match(stayTexts, /Deploy to/);
  assert.match(stayTexts, /cluster/);
  assert.deepEqual(enterTexts, ["production"]);

  const cjkTokens = computeMorphTextTokens("静奢纯白工作台", "静奢黑金工作台");
  assert.deepEqual(
    cjkTokens.filter((t) => t.state === "enter").map((t) => t.text),
    ["黑", "金"],
  );

  // 2. Web Haptics degrades cleanly in Node (no navigator.vibrate) and preserves pattern presets
  assert.deepEqual(Object.keys(HAPTIC_PATTERNS).sort(), [
    "error",
    "heavy",
    "light",
    "medium",
    "selection",
    "success",
    "warning",
  ]);
  assert.equal(triggerHaptic("success"), false);

  // 3. Three.js / WebGPU / TresJS / Blender Studio Bridge presets & adaptive DPR config
  assert.deepEqual(Object.keys(STUDIO_3D_LIGHTING_PRESETS).sort(), [
    "editorial-paper",
    "liquid-refraction",
    "obsidian-rim",
    "quiet-studio",
  ]);
  assert.deepEqual(Object.keys(BLENDER_EXPORT_PROFILES).sort(), [
    "gaussian-splat",
    "hero-product",
    "interactive-scene",
  ]);
  assert.equal(STUDIO_3D_LIGHTING_PRESETS["liquid-refraction"].material.ior, 1.45);
  assert.equal(BLENDER_EXPORT_PROFILES["hero-product"].geometryCompression, "meshopt");
  assert.equal(BLENDER_EXPORT_PROFILES["gaussian-splat"].renderer, "sparkjs");

  const caps = detectWebGpuSupport({ gpu: {} }, undefined);
  assert.equal(caps.webgpu, true);
  assert.equal(caps.preferredRenderer, "webgpu");

  const lowPowerCfg = resolveStudio3DSceneConfig("quiet-studio", {
    mode: "dark",
    reducedMotion: true,
    deviceMemory: 2,
    hardwareConcurrency: 2,
    capabilities: { webgpu: false, webgl2: true, preferredRenderer: "webgl2" },
  });
  assert.equal(lowPowerCfg.background, "#0E1117");
  assert.equal(lowPowerCfg.lowPower, true);
  assert.deepEqual(lowPowerCfg.renderer.dpr, [1, 1.25]);
  assert.equal(lowPowerCfg.renderer.frameloop, "demand");
  assert.equal(lowPowerCfg.renderer.preferred, "webgl2");

  // 4. AI 3D closed-loop QA gates & budget validator
  assert.equal(STUDIO_3D_QA_GATES.workflowSteps.length, 4);
  assert.equal(STUDIO_3D_QA_GATES.viewports.length, 3);
  const ok3d = validateStudio3DMetrics(
    {
      payloadKb: 1450,
      triangles: 52000,
      maxTexturePx: 2048,
      drawCalls: 48,
      activeWebGlContexts: 1,
      fps: 60,
      hasPartsSpec: true,
      renderVerified: true,
    },
    "hero-product",
  );
  assert.equal(ok3d.ok, true);
  assert.equal(ok3d.violations.length, 0);

  const bad3d = validateStudio3DMetrics(
    {
      payloadKb: 2400,
      triangles: 110000,
      drawCalls: 180,
      fps: 38,
      hasPartsSpec: false,
      renderVerified: false,
    },
    "hero-product",
  );
  assert.equal(bad3d.ok, false);
  const badMetrics = new Set(bad3d.violations.map((v) => v.metric));
  assert.ok(badMetrics.has("payloadKb"));
  assert.ok(badMetrics.has("triangles"));
  assert.ok(badMetrics.has("drawCalls"));
  assert.ok(badMetrics.has("fps"));
  assert.ok(badMetrics.has("hasPartsSpec"));
  assert.ok(badMetrics.has("renderVerified"));

  const badSplat = validateStudio3DMetrics({ splatsMobile: 320000 }, "gaussian-splat");
  assert.equal(badSplat.ok, false);
  assert.equal(badSplat.violations[0].metric, "splatsMobile");

  const unknownProfile = validateStudio3DMetrics({ payloadKb: 100 }, "unknown-profile");
  assert.equal(unknownProfile.ok, false);
  assert.equal(unknownProfile.violations[0].metric, "profile");
});

test("v1.27 editorial chart primitives compute nice axes, bullet benchmarks, proportions, grouped bars, and dual-axis monotone trends", () => {
  const axis = computeNiceAxisTicks(710, 0, 4);
  assert.equal(axis.min, 0);
  assert.ok(axis.max >= 710 && axis.ticks.length >= 3);

  const bulletOk = computeBulletLayout({ value: 67, target: 25, max: 100 });
  assert.equal(bulletOk.met, true);
  assert.equal(bulletOk.tone, "success");
  assert.equal(bulletOk.targetPct, 25);

  const bulletInvFail = computeBulletLayout({ value: 30, target: 25, max: 50, invert: true });
  assert.equal(bulletInvFail.met, false);
  assert.equal(bulletInvFail.tone, "warning");
  assert.equal(bulletInvFail.delta, 5);

  const prop = computeProportionLayout([
    { label: "客户扣费", value: 104.4 },
    { label: "管理员", value: 14.23 },
  ]);
  assert.equal(prop.segments.length, 2);
  assert.ok(Math.abs(prop.segments[0].pct + prop.segments[1].pct - 100) < 0.2);

  const bars = computeBarChartLayout(
    [
      { label: "站点A", values: [66, 48] },
      { label: "站点B", values: [35, 40] },
    ],
    [
      { key: "rev", label: "客户扣费", tone: "ink" },
      { key: "cost", label: "渠道扣款", tone: "amber" },
    ],
  );
  assert.equal(bars.rows.length, 2);
  assert.equal(bars.rows[0].bars.length, 2);
  assert.ok(bars.max >= 66);

  const trend = computeTrendChartLayout(
    [
      { id: "qps", label: "QPS", data: [0.1, 0.4, 0.2, 0.5], area: true },
      { id: "tps", label: "TPS", data: [10, 42, 18, 50], yAxis: "right", dashed: true },
    ],
    ["20:25", "20:33", "20:41", "20:49"],
    { curve: "smooth", referenceValue: 0.35 },
  );
  assert.equal(trend.hasRightAxis, true);
  assert.equal(trend.series.length, 2);
  assert.match(trend.series[0].linePath, /^M/);
  assert.match(trend.series[0].areaPath, /Z$/);
  assert.ok(trend.referenceY !== null);
  assert.equal(trend.rightTicks.length > 0, true);
});

test("UiGlowBorder keeps a crisp rim-only masked beam with zero blurred smog halo", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const path = await import("node:path");
  const effectsCss = readFileSync(
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/styles/effects.css"),
    "utf8",
  );
  const beforeRule = effectsCss.match(/\.ui-glow-border:before\{[^}]+\}/)?.[0] ?? "";
  assert.ok(beforeRule.includes("mask-composite:exclude"), "UiGlowBorder::before must mask out interior content-box");
  assert.ok(beforeRule.includes("-webkit-mask-composite:xor"), "UiGlowBorder::before must include WebKit xor mask");
  assert.ok(!/\.ui-glow-border:after\{[^}]*filter:blur/.test(effectsCss), "UiGlowBorder must not paint a blurry outer fog ::after halo");
  assert.ok(effectsCss.includes("[data-ui-spotlight]"), "effects.css must ship reusable [data-ui-spotlight] optical hover glow");
});

test("mountOpticalPointerGlow snaps on entry, damps pointer movement, and pauses while scrolling", async () => {
  const { mountOpticalPointerGlow } = await import("../packages/effects/index.js");
  const env = createFakeDomEnv();
  try {
    document.documentElement.dataset = {};
    const card = new env.FakeElement("div");
    card._rect = { left: 100, top: 50, width: 200, height: 100 };
    card.closest = (sel) => (sel.includes("data-ui-spotlight") ? card : null);
    card.getBoundingClientRect = () => card._rect;
    globalThis.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });

    const dispose = mountOpticalPointerGlow({ selector: "[data-ui-spotlight]" });
    const moveListeners = env.winListeners.get("pointermove");
    assert.ok(moveListeners && moveListeners.size === 1, "mounts passive pointermove listener");
    const fireMove = (x, y, pointerType = "mouse") => {
      for (const fn of moveListeners) fn({ target: card, clientX: x, clientY: y, pointerType });
    };

    // Touch events are ignored
    fireMove(120, 60, "touch");
    assert.equal(card.style.getPropertyValue("--ui-spot-x"), "");

    // First entry snaps directly to pointer (no jump from 50%)
    fireMove(160, 80);
    assert.equal(card.style.getPropertyValue("--ui-spot-x"), "60.0px");
    assert.equal(card.style.getPropertyValue("--ui-spot-y"), "30.0px");

    // Subsequent movement schedules damped rAF interpolation and settles cleanly
    fireMove(240, 120);
    for (let i = 0; i < 40; i++) env.stepFrame(16);
    assert.equal(card.style.getPropertyValue("--ui-spot-x"), "140.0px");
    assert.equal(card.style.getPropertyValue("--ui-spot-y"), "70.0px");
    assert.equal(env.rafCount, 0, "stops RAF loop once settled");

    // Scroll pause skips writes
    document.documentElement.dataset.uiScrolling = "true";
    fireMove(110, 60);
    assert.equal(card.style.getPropertyValue("--ui-spot-x"), "140.0px");
    delete document.documentElement.dataset.uiScrolling;

    dispose();
    assert.equal(env.winListeners.get("pointermove")?.size ?? 0, 0, "cleans up pointermove listener");
  } finally {
    env.restore();
  }
});
