import { clampNumber } from "./index.js";

function cross2d(ax, ay, bx, by, px, py) {
  return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
}

function pointInTriangle(p, a, b, c) {
  const c1 = cross2d(a.x, a.y, b.x, b.y, p.x, p.y);
  const c2 = cross2d(b.x, b.y, c.x, c.y, p.x, p.y);
  const c3 = cross2d(c.x, c.y, a.x, a.y, p.x, p.y);
  const hasNeg = c1 < 0 || c2 < 0 || c3 < 0;
  const hasPos = c1 > 0 || c2 > 0 || c3 > 0;
  return !(hasNeg && hasPos);
}

/**
 * Safe Triangle geometry check: returns true when `point` lies inside the
 * convex corridor from `apex` (pointer leave coordinate) to `targetRect`.
 */
export function isPointInSafeTriangle(point, apex, targetRect, padding = 6) {
  if (!point || !apex || !targetRect) return false;
  const pad = Math.max(0, Number(padding) || 0);
  const left = targetRect.left - pad;
  const right = targetRect.right + pad;
  const top = targetRect.top - pad;
  const bottom = targetRect.bottom + pad;
  if (
    point.x >= left &&
    point.x <= right &&
    point.y >= top &&
    point.y <= bottom
  ) {
    return true;
  }
  const tl = { x: left, y: top };
  const tr = { x: right, y: top };
  const br = { x: right, y: bottom };
  const bl = { x: left, y: bottom };
  return (
    pointInTriangle(point, apex, tl, tr) ||
    pointInTriangle(point, apex, tr, br) ||
    pointInTriangle(point, apex, br, bl) ||
    pointInTriangle(point, apex, bl, tl)
  );
}

/**
 * Hover Intent + Safe Triangle controller for hovercards and flyout submenus.
 */
export function createHoverIntent(options = {}) {
  const openDelay = clampNumber(options.openDelay, 0, 1200, 140);
  const closeDelay = clampNumber(options.closeDelay, 0, 1200, 180);
  const safePadding = clampNumber(options.safePadding, 0, 48, 8);
  const getTargetRect = options.getTargetRect;
  const onOpenChange = options.onOpenChange;

  let open = false;
  let openTimer = null;
  let closeTimer = null;
  let leaveApex = null;
  let cachedTargetRect = null;
  let insideTrigger = false;
  let insideContent = false;
  let trackingMove = false;
  let moveRaf = 0;
  let latestPt = null;

  const clearTimers = () => {
    if (openTimer !== null) {
      clearTimeout(openTimer);
      openTimer = null;
    }
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const setOpen = (next) => {
    if (open === next) return;
    open = next;
    if (!next) {
      leaveApex = null;
      cachedTargetRect = null;
      stopPointerTracking();
    }
    onOpenChange?.(open);
  };

  const evaluatePointer = () => {
    moveRaf = 0;
    if (!open || insideTrigger || insideContent || !leaveApex || !latestPt) return;
    const rect = cachedTargetRect ?? (cachedTargetRect = getTargetRect?.() ?? null);
    if (!rect) return;
    if (isPointInSafeTriangle(latestPt, leaveApex, rect, safePadding)) {
      if (closeTimer !== null) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      closeTimer = setTimeout(() => {
        if (!insideTrigger && !insideContent) setOpen(false);
      }, closeDelay + 120);
    } else if (closeTimer === null) {
      closeTimer = setTimeout(() => {
        if (!insideTrigger && !insideContent) setOpen(false);
      }, closeDelay);
    }
  };

  const onDocPointerMove = (event) => {
    if (!open || insideTrigger || insideContent || !leaveApex) return;
    latestPt = { x: event.clientX, y: event.clientY };
    if (typeof requestAnimationFrame === "function") {
      if (!moveRaf) moveRaf = requestAnimationFrame(evaluatePointer);
    } else {
      evaluatePointer();
    }
  };

  const startPointerTracking = () => {
    cachedTargetRect = getTargetRect?.() ?? null;
    if (trackingMove || typeof document === "undefined") return;
    trackingMove = true;
    document.addEventListener("pointermove", onDocPointerMove, { passive: true });
  };

  const stopPointerTracking = () => {
    if (moveRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(moveRaf);
    }
    moveRaf = 0;
    latestPt = null;
    cachedTargetRect = null;
    if (!trackingMove || typeof document === "undefined") return;
    trackingMove = false;
    document.removeEventListener("pointermove", onDocPointerMove);
  };

  const scheduleClose = (apex) => {
    if (closeTimer !== null) clearTimeout(closeTimer);
    if (apex && open) {
      leaveApex = apex;
      startPointerTracking();
    }
    closeTimer = setTimeout(() => {
      closeTimer = null;
      if (!insideTrigger && !insideContent) {
        setOpen(false);
      }
    }, closeDelay);
  };

  return {
    isOpen: () => open,
    onEnterTrigger() {
      insideTrigger = true;
      leaveApex = null;
      stopPointerTracking();
      if (closeTimer !== null) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (open) return;
      if (openTimer !== null) clearTimeout(openTimer);
      if (openDelay === 0) {
        setOpen(true);
      } else {
        openTimer = setTimeout(() => {
          openTimer = null;
          if (insideTrigger) setOpen(true);
        }, openDelay);
      }
    },
    onLeaveTrigger(event) {
      insideTrigger = false;
      if (openTimer !== null) {
        clearTimeout(openTimer);
        openTimer = null;
      }
      if (!open) return;
      const apex =
        event && typeof event.clientX === "number"
          ? { x: event.clientX, y: event.clientY }
          : null;
      scheduleClose(apex);
    },
    onEnterContent() {
      insideContent = true;
      leaveApex = null;
      stopPointerTracking();
      if (closeTimer !== null) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    },
    onLeaveContent() {
      insideContent = false;
      scheduleClose(null);
    },
    openNow() {
      clearTimers();
      leaveApex = null;
      stopPointerTracking();
      setOpen(true);
    },
    closeNow() {
      insideTrigger = false;
      insideContent = false;
      clearTimers();
      setOpen(false);
    },
    destroy() {
      clearTimers();
      stopPointerTracking();
      insideTrigger = false;
      insideContent = false;
      leaveApex = null;
    },
  };
}

/**
 * Touch Slop + Axis Locking + Hysteresis gesture disambiguator.
 */
export function createGestureDisambiguator(options = {}) {
  const slopPx = clampNumber(options.slopPx, 1, 64, 6);
  const lockRatio = clampNumber(options.lockRatio, 1, 5, 1.25);
  const hysteresisPx = clampNumber(options.hysteresisPx, 0, 24, 2);

  let originX = 0;
  let originY = 0;
  let phase = "idle";
  let axis = "none";

  return {
    start(x, y) {
      originX = Number(x) || 0;
      originY = Number(y) || 0;
      phase = "pending";
      axis = "none";
      return { phase, axis, dx: 0, dy: 0, distance: 0 };
    },
    move(x, y) {
      const dx = (Number(x) || 0) - originX;
      const dy = (Number(y) || 0) - originY;
      const distance = Math.hypot(dx, dy);
      if (phase === "pending" && distance >= slopPx) {
        phase = "dragging";
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (ax >= ay * lockRatio + hysteresisPx) {
          axis = "x";
        } else if (ay >= ax * lockRatio + hysteresisPx) {
          axis = "y";
        } else {
          axis = ax >= ay ? "x" : "y";
        }
      }
      return { phase, axis, dx, dy, distance };
    },
    reset() {
      phase = "idle";
      axis = "none";
      originX = 0;
      originY = 0;
    },
    getState() {
      return { phase, axis };
    },
  };
}

/**
 * Magnetic detents with release hysteresis to prevent edge jitter.
 */
export function snapToMagneticDetent(value, detents, radius = 4, options = {}) {
  const v = Number(value);
  if (!Number.isFinite(v) || !Array.isArray(detents) || detents.length === 0) {
    return { value: v, snapped: false, detent: null };
  }
  const captureRadius = Math.max(0, Number(radius) || 0);
  const releaseRadius = Math.max(
    captureRadius,
    Number(options.releaseRadius) || captureRadius * 1.35,
  );
  const activeDetent =
    typeof options.activeDetent === "number" && Number.isFinite(options.activeDetent)
      ? options.activeDetent
      : null;

  if (
    activeDetent !== null &&
    Math.abs(v - activeDetent) <= releaseRadius
  ) {
    return { value: activeDetent, snapped: true, detent: activeDetent };
  }

  let nearest = null;
  let bestDist = Infinity;
  for (const raw of detents) {
    const d = Number(raw);
    if (!Number.isFinite(d)) continue;
    const dist = Math.abs(v - d);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = d;
    }
  }
  if (nearest !== null && bestDist <= captureRadius) {
    return { value: nearest, snapped: true, detent: nearest };
  }
  return { value: v, snapped: false, detent: null };
}

/**
 * Anti-Flash Loading Delay FSM:
 * Fast operations (< delayMs) never flash a spinner; once shown, stays visible
 * for at least minDurationMs so loading indicators feel calm and intentional.
 */
export function createDelayedLoading(options = {}) {
  const delayMs = clampNumber(options.delayMs, 0, 5000, 160);
  const minDurationMs = clampNumber(options.minDurationMs, 0, 5000, 320);
  const nowFn = typeof options.now === "function" ? options.now : () => Date.now();
  const onChange = options.onChange;

  let visible = false;
  let shownAt = 0;
  let delayTimer = null;
  let hideTimer = null;

  const setVisible = (next) => {
    if (visible === next) return;
    visible = next;
    if (next) shownAt = nowFn();
    onChange?.(visible);
  };

  return {
    isVisible: () => visible,
    setLoading(active) {
      if (active) {
        if (hideTimer !== null) {
          clearTimeout(hideTimer);
          hideTimer = null;
        }
        if (visible || delayTimer !== null) return;
        if (delayMs === 0) {
          setVisible(true);
        } else {
          delayTimer = setTimeout(() => {
            delayTimer = null;
            setVisible(true);
          }, delayMs);
        }
        return;
      }

      if (delayTimer !== null) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (!visible) return;
      const elapsed = nowFn() - shownAt;
      const remaining = Math.max(0, minDurationMs - elapsed);
      if (remaining === 0) {
        setVisible(false);
      } else if (hideTimer === null) {
        hideTimer = setTimeout(() => {
          hideTimer = null;
          setVisible(false);
        }, remaining);
      }
    },
    destroy() {
      if (delayTimer !== null) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (hideTimer !== null) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    },
  };
}

/**
 * Roving Tabindex keyboard navigation controller (RTL-aware).
 */
export function createRovingTabindex(container, options = {}) {
  if (!container || typeof container.querySelectorAll !== "function") {
    return { sync() {}, focusIndex() {}, destroy() {} };
  }
  const selector =
    options.itemSelector ||
    'button:not([disabled]), [role="tab"]:not([aria-disabled="true"]), [role="menuitem"]:not([aria-disabled="true"]), [data-roving-item]:not([disabled])';
  const orientation = options.orientation || "horizontal";
  const loop = options.loop !== false;
  const onFocusChange = options.onFocusChange;

  const getItems = () =>
    Array.from(container.querySelectorAll(selector)).filter(
      (el) =>
        !el.hasAttribute("disabled") &&
        el.getAttribute("aria-disabled") !== "true",
    );

  const sync = (preferredIndex) => {
    const items = getItems();
    if (!items.length) return -1;
    let activeIdx =
      typeof preferredIndex === "number" &&
      preferredIndex >= 0 &&
      preferredIndex < items.length
        ? preferredIndex
        : items.findIndex((el) => el.getAttribute("tabindex") === "0");
    if (activeIdx < 0) activeIdx = 0;
    items.forEach((el, idx) => {
      el.setAttribute("tabindex", idx === activeIdx ? "0" : "-1");
    });
    return activeIdx;
  };

  const focusIndex = (index) => {
    const items = getItems();
    if (!items.length) return;
    const bounded = loop
      ? ((index % items.length) + items.length) % items.length
      : Math.max(0, Math.min(items.length - 1, index));
    sync(bounded);
    items[bounded]?.focus();
    onFocusChange?.(bounded, items[bounded]);
  };

  const onKeyDown = (event) => {
    const items = getItems();
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    if (current < 0) return;
    const isRtl =
      Boolean(container.closest?.('[dir="rtl"]')) ||
      (typeof getComputedStyle === "function" &&
        getComputedStyle(container).direction === "rtl");

    const nextKeys = [];
    const prevKeys = [];
    if (orientation === "horizontal" || orientation === "both") {
      nextKeys.push(isRtl ? "ArrowLeft" : "ArrowRight");
      prevKeys.push(isRtl ? "ArrowRight" : "ArrowLeft");
    }
    if (orientation === "vertical" || orientation === "both") {
      nextKeys.push("ArrowDown");
      prevKeys.push("ArrowUp");
    }

    if (nextKeys.includes(event.key)) {
      event.preventDefault();
      focusIndex(current + 1);
    } else if (prevKeys.includes(event.key)) {
      event.preventDefault();
      focusIndex(current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusIndex(items.length - 1);
    }
  };

  const onFocusIn = (event) => {
    const items = getItems();
    const idx = items.indexOf(event.target);
    if (idx >= 0) sync(idx);
  };

  sync(0);
  container.addEventListener("keydown", onKeyDown);
  container.addEventListener("focusin", onFocusIn);

  return {
    sync,
    focusIndex,
    destroy() {
      container.removeEventListener("keydown", onKeyDown);
      container.removeEventListener("focusin", onFocusIn);
    },
  };
}

/**
 * View-keyed Scroll Restoration helper for SPAs and tabbed workbenches.
 */
export function createScrollRestoration(options = {}) {
  const storageKey = options.storageKey || "";
  const persistDebounceMs = clampNumber(options.persistDebounceMs, 0, 2000, 0);
  const positions = new Map();
  let persistTimer = null;

  if (storageKey && typeof sessionStorage !== "undefined") {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
      if (saved && typeof saved === "object") {
        for (const [k, v] of Object.entries(saved)) {
          if (v && typeof v.y === "number") {
            positions.set(k, { x: Number(v.x) || 0, y: v.y });
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  const persistNow = () => {
    if (persistTimer !== null) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (!storageKey || typeof sessionStorage === "undefined") return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify(Object.fromEntries(positions.entries())),
      );
    } catch {
      // ignore storage errors
    }
  };

  const schedulePersist = () => {
    if (!storageKey || typeof sessionStorage === "undefined") return;
    if (persistDebounceMs <= 0) {
      persistNow();
      return;
    }
    if (persistTimer !== null) clearTimeout(persistTimer);
    persistTimer = setTimeout(persistNow, persistDebounceMs);
  };

  return {
    save(key, target) {
      if (!key) return;
      const isWin =
        !target || (typeof window !== "undefined" && target === window);
      const x = isWin
        ? typeof window !== "undefined"
          ? window.scrollX
          : 0
        : target.scrollLeft || 0;
      const y = isWin
        ? typeof window !== "undefined"
          ? window.scrollY
          : 0
        : target.scrollTop || 0;
      positions.set(String(key), { x, y });
      schedulePersist();
    },
    get(key) {
      return positions.get(String(key)) || null;
    },
    restore(key, target) {
      const pos = positions.get(String(key));
      if (!pos) return false;
      const apply = () => {
        const isWin =
          !target || (typeof window !== "undefined" && target === window);
        if (isWin && typeof window !== "undefined") {
          window.scrollTo({ left: pos.x, top: pos.y, behavior: "instant" });
        } else if (target && typeof target.scrollTo === "function") {
          target.scrollTo({ left: pos.x, top: pos.y, behavior: "instant" });
        }
      };
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => requestAnimationFrame(apply));
      } else {
        apply();
      }
      return true;
    },
    flush() {
      persistNow();
    },
    clear(key) {
      if (key === undefined) {
        positions.clear();
      } else {
        positions.delete(String(key));
      }
      persistNow();
    },
    destroy() {
      persistNow();
    },
  };
}

/**
 * Sets `data-ui-scrolling="true"` on the root element while scrolling and clears
 * it after `idleMs` so GPU aurora backdrops and pointer-glow tracking pause cleanly.
 */
export function observeScrollPause(target, options = {}) {
  if (typeof document === "undefined") return () => {};
  const scrollTarget = target || (typeof window !== "undefined" ? window : null);
  if (!scrollTarget || typeof scrollTarget.addEventListener !== "function") return () => {};
  const rootEl = options.rootElement || document.documentElement;
  const attr = options.attribute || "data-ui-scrolling";
  const idleMs = clampNumber(options.idleMs, 40, 1000, 140);
  let timer = null;
  let active = false;

  const clear = () => {
    timer = null;
    if (active) {
      active = false;
      rootEl.removeAttribute(attr);
    }
  };

  const onScroll = () => {
    if (!active) {
      active = true;
      rootEl.setAttribute(attr, "true");
    }
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(clear, idleMs);
  };

  scrollTarget.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    scrollTarget.removeEventListener("scroll", onScroll);
    if (timer !== null) clearTimeout(timer);
    clear();
  };
}

function toHalfWidthAscii(str) {
  return String(str ?? "").replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  ).replace(/\u3000/g, " ");
}

/**
 * Forgiving Format input normalization: accepts full-width chars, stray spaces,
 * mixed casing, and separators gracefully.
 */
export function normalizeForgivingInput(raw, kind = "text") {
  const half = toHalfWidthAscii(raw);
  if (kind === "email") {
    return half.replace(/\s+/g, "").toLowerCase();
  }
  if (kind === "phone") {
    return half.replace(/[\s\-().]+/g, "");
  }
  if (kind === "slug") {
    return half
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  return half.trim().replace(/\s+/g, " ");
}

/**
 * Reward Early, Punish Late validation state machine.
 * Errors appear only after blur/submit; fixes turn valid immediately on input.
 */
export function createFieldValidationFlow(validate) {
  const state = {
    status: "idle",
    touched: false,
    error: null,
  };

  const evaluate = (value) => {
    const err = validate ? validate(value) : null;
    return err ? String(err) : null;
  };

  return {
    getState: () => ({ ...state }),
    onInput(value) {
      const err = evaluate(value);
      if (!err) {
        state.error = null;
        state.status =
          String(value ?? "").trim().length > 0 ? "valid" : "idle";
      } else if (state.touched) {
        state.error = err;
        state.status = "invalid";
      } else {
        state.error = null;
        state.status = "editing";
      }
      return { ...state };
    },
    onBlur(value) {
      state.touched = true;
      const err = evaluate(value);
      if (err) {
        state.error = err;
        state.status = "invalid";
      } else {
        state.error = null;
        state.status =
          String(value ?? "").trim().length > 0 ? "valid" : "idle";
      }
      return { ...state };
    },
    onSubmit(value) {
      state.touched = true;
      const err = evaluate(value);
      if (err) {
        state.error = err;
        state.status = "invalid";
      } else {
        state.error = null;
        state.status = "valid";
      }
      return { ...state };
    },
    reset() {
      state.status = "idle";
      state.touched = false;
      state.error = null;
      return { ...state };
    },
  };
}

function levenshteinBounded(a, b, maxDist = 4) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

function isSubsequence(needle, haystack) {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (haystack[j] === needle[i]) i++;
  }
  return i === needle.length;
}

/**
 * Lightweight fuzzy similarity score [0, 1] for Zero-Result Rescue.
 */
export function scoreFuzzyMatch(query, candidate) {
  const q = toHalfWidthAscii(query).trim().toLowerCase();
  const c = toHalfWidthAscii(candidate).trim().toLowerCase();
  if (!q || !c) return 0;
  if (c === q) return 1;
  if (c.startsWith(q)) return 0.94;
  if (c.includes(q)) return 0.86;

  // Compare against stripped Ui prefix too (e.g., "QrCod" vs "UiQrCode")
  const bare = c.startsWith("ui") && c.length > 2 ? c.slice(2) : c;
  let best = 0;
  if (isSubsequence(q, c) || isSubsequence(q, bare)) {
    best = Math.max(best, 0.72 * (q.length / Math.max(q.length, bare.length)));
  }

  for (const target of [c, bare]) {
    const maxDist = Math.max(2, Math.ceil(Math.max(q.length, target.length) * 0.45));
    const dist = levenshteinBounded(q, target, maxDist);
    if (dist <= maxDist) {
      const sim = 1 - dist / Math.max(q.length, target.length);
      best = Math.max(best, sim * 0.85);
    }
  }

  // Bigram overlap for CJK or multi-word phrases
  if (q.length >= 2 && c.length >= 2) {
    const qGrams = new Set();
    for (let i = 0; i < q.length - 1; i++) qGrams.add(q.slice(i, i + 2));
    let shared = 0;
    for (let i = 0; i < c.length - 1; i++) {
      if (qGrams.has(c.slice(i, i + 2))) shared++;
    }
    if (shared > 0) {
      const dice = (2 * shared) / (q.length - 1 + (c.length - 1));
      best = Math.max(best, dice * 0.82);
    }
  }

  return Number(clampNumber(best, 0, 1, 0).toFixed(3));
}

/**
 * Zero-Result Rescue: rank approximate suggestions when exact search returns empty.
 */
export function findZeroResultSuggestions(query, items, options = {}) {
  const q = String(query ?? "").trim();
  if (!q || !Array.isArray(items) || !items.length) return [];
  const limit = clampNumber(options.limit, 1, 12, 5);
  const minScore = clampNumber(options.minScore, 0.05, 0.95, 0.34);
  const getText =
    typeof options.getText === "function"
      ? options.getText
      : (item) => (typeof item === "string" ? item : String(item?.label || item?.name || ""));

  const scored = [];
  for (const item of items) {
    const rawText = getText(item);
    const fields = Array.isArray(rawText) ? rawText : [rawText];
    let best = 0;
    for (const f of fields) {
      const s = scoreFuzzyMatch(q, f);
      if (s > best) best = s;
    }
    if (best >= minScore) {
      scored.push({ item, score: best });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}

/**
 * FLIP layout transition helpers (respects prefers-reduced-motion).
 */
export function captureFlipSnapshot(elements) {
  const map = new Map();
  if (!elements) return map;
  for (const el of elements) {
    if (el && typeof el.getBoundingClientRect === "function") {
      map.set(el, el.getBoundingClientRect());
    }
  }
  return map;
}

export function playFlipTransition(elements, snapshot, options = {}) {
  if (!elements || !snapshot || snapshot.size === 0) return;
  const reduced =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  if (reduced) return;
  const duration = clampNumber(options.duration, 60, 800, 240);
  const easing = options.easing || "cubic-bezier(0.22, 1, 0.36, 1)";

  for (const el of elements) {
    const first = snapshot.get(el);
    if (!first || typeof el.getBoundingClientRect !== "function") continue;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    if (typeof el.animate === "function") {
      el.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration, easing },
      );
    }
  }
}

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "submit",
  "reset",
  "checkbox",
  "radio",
  "range",
  "file",
  "color",
  "image",
  "hidden",
]);

/**
 * Returns true when `target` owns native text undo (`<input>`, `<textarea>`,
 * `<select>`, or `[contenteditable]`) so global Cmd/Ctrl+Z toast undo never
 * hijacks user typing history.
 */
export function isEditableUndoTarget(target) {
  if (!target || typeof target !== "object") return false;
  const el = /** @type {any} */ (target);
  if (el.isContentEditable === true) return true;
  if (typeof el.getAttribute === "function") {
    const ce = el.getAttribute("contenteditable");
    if (ce === "" || ce === "true" || ce === "plaintext-only") return true;
  }
  if (
    typeof el.closest === "function" &&
    el.closest('[contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]')
  ) {
    return true;
  }
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "SELECT") return !el.disabled;
  if (tag === "TEXTAREA") return !el.readOnly && !el.disabled;
  if (tag === "INPUT") {
    if (el.readOnly || el.disabled) return false;
    const type = String(el.type || "text").toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(type);
  }
  return false;
}

/**
 * Matches global `Cmd/Ctrl + Z` (without Shift/Alt or IME composition) outside
 * native text inputs, enabling optimistic Toast undo via keyboard.
 */
export function isUndoHotkeyEvent(event) {
  if (!event || event.defaultPrevented || event.isComposing) return false;
  if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) {
    return false;
  }
  if (typeof event.key !== "string" || event.key.toLowerCase() !== "z") {
    return false;
  }
  return !isEditableUndoTarget(event.target);
}

/**
 * Lightweight CJK + Latin token-level LCS diff for AI prompt critique and
 * rewrite review (absorbed from image-sub2api-studio). Bounds DP memory at
 * 40,000 cells with deterministic whole-block fallback for very long inputs.
 */
export function computeWordDiff(beforeText = "", afterText = "") {
  const before = String(beforeText ?? "");
  const after = String(afterText ?? "");
  if (!before && !after) return [];
  if (before === after) return [{ type: "same", text: before }];
  const tokenize = (text) =>
    text.match(/[\u4e00-\u9fa5]|[A-Za-z0-9_.-]+|\s+|[^\s]/g) || [];
  const a = tokenize(before);
  const b = tokenize(after);
  if (a.length * b.length > 40000) {
    return [
      ...(before ? [{ type: "removed", text: before }] : []),
      ...(after ? [{ type: "added", text: after }] : []),
    ];
  }
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const parts = [];
  let i = 0;
  let j = 0;
  const push = (type, text) => {
    if (!text) return;
    const prev = parts[parts.length - 1];
    if (prev && prev.type === type) prev.text += text;
    else parts.push({ type, text });
  };
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      push("same", a[i]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push("removed", a[i]);
      i++;
    } else {
      push("added", b[j]);
      j++;
    }
  }
  while (i < m) push("removed", a[i++]);
  while (j < n) push("added", b[j++]);
  return parts;
}
