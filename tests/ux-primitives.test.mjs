import test from "node:test";
import assert from "node:assert/strict";
import {
  isPointInSafeTriangle,
  createHoverIntent,
  createGestureDisambiguator,
  snapToMagneticDetent,
  createDelayedLoading,
  normalizeForgivingInput,
  createFieldValidationFlow,
  scoreFuzzyMatch,
  findZeroResultSuggestions,
  isEditableUndoTarget,
  isUndoHotkeyEvent,
  computeWordDiff,
  createScrollRestoration,
  observeScrollPause,
} from "../packages/effects/index.js";

test("Safe Triangle allows diagonal travel toward target rect and rejects opposite travel", () => {
  const apex = { x: 100, y: 100 };
  const targetRect = { left: 140, right: 340, top: 80, bottom: 260 };

  assert.equal(isPointInSafeTriangle({ x: 120, y: 140 }, apex, targetRect), true);
  assert.equal(isPointInSafeTriangle({ x: 180, y: 160 }, apex, targetRect), true);
  assert.equal(isPointInSafeTriangle({ x: 40, y: 100 }, apex, targetRect), false);
  assert.equal(isPointInSafeTriangle({ x: 110, y: 40 }, apex, targetRect), false);
});

test("createHoverIntent prevents pass-through flicker and cleans up timers", async () => {
  const events = [];
  const ctrl = createHoverIntent({
    openDelay: 30,
    closeDelay: 30,
    onOpenChange: (open) => events.push(open),
  });

  // Brief pass-through (< openDelay) should never open
  ctrl.onEnterTrigger();
  await new Promise((r) => setTimeout(r, 12));
  ctrl.onLeaveTrigger({ clientX: 0, clientY: 0 });
  await new Promise((r) => setTimeout(r, 70));
  assert.deepEqual(events, []);

  // Intentional hover opens and stays open when entering content
  ctrl.onEnterTrigger();
  await new Promise((r) => setTimeout(r, 90));
  assert.deepEqual(events, [true]);
  ctrl.onLeaveTrigger({ clientX: 10, clientY: 10 });
  ctrl.onEnterContent();
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(ctrl.isOpen(), true);
  ctrl.onLeaveContent();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(ctrl.isOpen(), false);
  ctrl.destroy();
});

test("Gesture disambiguator enforces touch slop and axis locking, magnetic detents apply hysteresis", () => {
  const g = createGestureDisambiguator({ slopPx: 8, lockRatio: 1.3 });
  g.start(100, 100);
  const small = g.move(104, 102);
  assert.equal(small.phase, "pending");
  assert.equal(small.axis, "none");

  const horiz = g.move(114, 103);
  assert.equal(horiz.phase, "dragging");
  assert.equal(horiz.axis, "x");
  // Once locked to x, moving vertically keeps x lock
  const stillHoriz = g.move(116, 140);
  assert.equal(stillHoriz.axis, "x");

  // Magnetic detents with release hysteresis
  const snapped = snapToMagneticDetent(48, [0, 50, 100], 4);
  assert.deepEqual(snapped, { value: 50, snapped: true, detent: 50 });
  // Inside release hysteresis (4 * 1.35 = 5.4) -> stays snapped
  const held = snapToMagneticDetent(55, [0, 50, 100], 4, { activeDetent: 50 });
  assert.deepEqual(held, { value: 50, snapped: true, detent: 50 });
  // Outside release hysteresis -> releases smoothly
  const released = snapToMagneticDetent(56, [0, 50, 100], 4, { activeDetent: 50 });
  assert.deepEqual(released, { value: 56, snapped: false, detent: null });
});

test("createDelayedLoading suppresses fast flicker and enforces minimum visible duration", async () => {
  const states = [];
  const loader = createDelayedLoading({
    delayMs: 30,
    minDurationMs: 250,
    onChange: (v) => states.push(v),
  });

  // Fast request (< 40ms) never flashes loading state
  loader.setLoading(true);
  await new Promise((r) => setTimeout(r, 15));
  loader.setLoading(false);
  await new Promise((r) => setTimeout(r, 45));
  assert.deepEqual(states, []);

  // Slow request shows after delay and stays visible at least minDurationMs
  loader.setLoading(true);
  await new Promise((r) => setTimeout(r, 80));
  assert.deepEqual(states, [true]);
  loader.setLoading(false);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(loader.isVisible(), true);
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(loader.isVisible(), false);
  loader.destroy();
});

test("Forgiving input normalization and Reward-Early Punish-Late validation flow", () => {
  assert.equal(normalizeForgivingInput("  Ｈｅｌｌｏ   Ｗｏｒｌｄ  ", "text"), "Hello World");
  assert.equal(normalizeForgivingInput(" User＠Example.COM ", "email"), "user@example.com");
  assert.equal(normalizeForgivingInput("１３８-００１３ ８０００", "phone"), "13800138000");

  const flow = createFieldValidationFlow((v) =>
    v.trim().length < 3 ? "至少 3 个字符" : null,
  );
  // Editing before blur never punishes prematurely
  const editing = flow.onInput("ab");
  assert.equal(editing.status, "editing");
  assert.equal(editing.error, null);

  // Blur shows error (punish late)
  const blurred = flow.onBlur("ab");
  assert.equal(blurred.status, "invalid");
  assert.equal(blurred.error, "至少 3 个字符");

  // Fixing immediately turns valid on input (reward early)
  const fixed = flow.onInput("abc");
  assert.equal(fixed.status, "valid");
  assert.equal(fixed.error, null);
});

test("Zero-Result Rescue fuzzy matching rescues typos for component names and CJK terms", () => {
  const catalog = [
    { name: "UiQrCode", purpose: "纯前端离线二维码渲染" },
    { name: "UiGhostInput", purpose: "低打扰行内幽灵文本补全输入框" },
    { name: "UiDataTable", purpose: "支持排序筛选的分页数据表格" },
    { name: "UiApprovalCard", purpose: "人在回路高危审批卡片" },
  ];

  assert.ok(scoreFuzzyMatch("QrCod", "UiQrCode") > 0.5);
  const qrRescued = findZeroResultSuggestions("QrCod", catalog, {
    getText: (x) => [x.name, x.purpose],
  });
  assert.equal(qrRescued[0]?.name, "UiQrCode");

  const ghostRescued = findZeroResultSuggestions("GhstInpt", catalog, {
    getText: (x) => [x.name, x.purpose],
  });
  assert.equal(ghostRescued[0]?.name, "UiGhostInput");
});

test("Global Cmd/Ctrl+Z undo hotkey guard avoids native text inputs while allowing non-text controls", () => {
  assert.equal(isEditableUndoTarget({ tagName: "INPUT", type: "text" }), true);
  assert.equal(isEditableUndoTarget({ tagName: "INPUT", type: "search" }), true);
  assert.equal(isEditableUndoTarget({ tagName: "TEXTAREA" }), true);
  assert.equal(isEditableUndoTarget({ tagName: "SELECT" }), true);
  assert.equal(isEditableUndoTarget({ tagName: "DIV", isContentEditable: true }), true);
  assert.equal(
    isEditableUndoTarget({
      tagName: "SPAN",
      closest: (sel) => (sel.includes("contenteditable") ? {} : null),
    }),
    true,
  );

  // Checkboxes, buttons, readonly inputs, and body should allow global toast undo
  assert.equal(isEditableUndoTarget({ tagName: "INPUT", type: "checkbox" }), false);
  assert.equal(isEditableUndoTarget({ tagName: "INPUT", type: "text", readOnly: true }), false);
  assert.equal(isEditableUndoTarget({ tagName: "BUTTON" }), false);
  assert.equal(isEditableUndoTarget({ tagName: "BODY" }), false);

  assert.equal(
    isUndoHotkeyEvent({ key: "z", ctrlKey: true, target: { tagName: "BUTTON" } }),
    true,
  );
  assert.equal(
    isUndoHotkeyEvent({ key: "Z", metaKey: true, target: { tagName: "INPUT", type: "checkbox" } }),
    true,
  );
  // Shift+Z (Redo), IME composing, preventDefault, and text inputs must be rejected
  assert.equal(
    isUndoHotkeyEvent({ key: "z", ctrlKey: true, shiftKey: true, target: { tagName: "BODY" } }),
    false,
  );
  assert.equal(
    isUndoHotkeyEvent({ key: "z", ctrlKey: true, isComposing: true, target: { tagName: "BODY" } }),
    false,
  );
  assert.equal(
    isUndoHotkeyEvent({ key: "z", ctrlKey: true, defaultPrevented: true, target: { tagName: "BODY" } }),
    false,
  );
  assert.equal(
    isUndoHotkeyEvent({ key: "z", ctrlKey: true, target: { tagName: "INPUT", type: "search" } }),
    false,
  );
});

test("computeWordDiff computes CJK + Latin token diffs and safely falls back on very long inputs", () => {
  assert.deepEqual(computeWordDiff("", ""), []);
  assert.deepEqual(computeWordDiff("纯白极简光影", "纯白极简光影"), [
    { type: "same", text: "纯白极简光影" },
  ]);

  const parts = computeWordDiff("电影级柔和光线 studio portrait", "电影级高对比柔和光线 editorial studio portrait");
  assert.ok(parts.some((p) => p.type === "added" && p.text.includes("高对比")));
  assert.ok(parts.some((p) => p.type === "added" && p.text.includes("editorial")));
  assert.ok(parts.some((p) => p.type === "same" && p.text.includes("电影级")));

  // Oversized DP matrix (>40,000 cells) falls back to deterministic removed/added blocks
  const longA = "a ".repeat(260);
  const longB = "b ".repeat(260);
  const fallback = computeWordDiff(longA, longB);
  assert.equal(fallback.length, 2);
  assert.equal(fallback[0].type, "removed");
  assert.equal(fallback[1].type, "added");
});

test("createScrollRestoration supports debounced persistence and observeScrollPause toggles data-ui-scrolling", async () => {
  const store = new Map();
  let setCount = 0;
  const origStorage = globalThis.sessionStorage;
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      setCount += 1;
      store.set(k, String(v));
    },
  };
  try {
    const ctrl = createScrollRestoration({ storageKey: "test-scroll", persistDebounceMs: 40 });
    ctrl.save("route-a", { scrollLeft: 0, scrollTop: 120 });
    ctrl.save("route-a", { scrollLeft: 0, scrollTop: 240 });
    assert.equal(setCount, 0, "debounced save must not write synchronously on every frame");
    assert.deepEqual(ctrl.get("route-a"), { x: 0, y: 240 });
    await new Promise((r) => setTimeout(r, 70));
    assert.equal(setCount, 1, "debounced save writes once after settle");
    ctrl.save("route-a", { scrollLeft: 0, scrollTop: 360 });
    ctrl.flush();
    assert.equal(setCount, 2, "flush persists immediately");
    ctrl.destroy();
  } finally {
    globalThis.sessionStorage = origStorage;
  }

  const attrs = new Map();
  const listeners = new Map();
  const origDoc = globalThis.document;
  globalThis.document = {
    documentElement: {
      setAttribute: (k, v) => attrs.set(k, v),
      removeAttribute: (k) => attrs.delete(k),
    },
  };
  const fakeTarget = {
    addEventListener: (ev, fn) => listeners.set(ev, fn),
    removeEventListener: (ev) => listeners.delete(ev),
  };
  try {
    const stop = observeScrollPause(fakeTarget, { idleMs: 40 });
    listeners.get("scroll")?.();
    assert.equal(attrs.get("data-ui-scrolling"), "true");
    await new Promise((r) => setTimeout(r, 70));
    assert.equal(attrs.has("data-ui-scrolling"), false);
    stop();
  } finally {
    globalThis.document = origDoc;
  }
});
