import test from "node:test";
import assert from "node:assert/strict";
import {
  observeActivity,
  mountCharacters,
  trackDualSpringIndicator,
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
