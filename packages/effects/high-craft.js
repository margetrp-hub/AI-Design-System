// 2026 High-Craft Runtime Primitives:
// 1. Web Audio Synthetic Tactile Micro-Sound Engine (zero audio files, opt-in hardware cues)
// 2. Fluid Variable-Height Morphing Observer (Family-drawer smooth height choreography)
// 3. Web Haptics Tactile Vibration Engine (web-haptics pattern presets, SSR & reduced-motion safe)
// 4. Morphing Text LCS Tokenizer (lochie/torph style stable-key text transitions)

export const TACTILE_SOUND_PROFILES = Object.freeze({
  tap: Object.freeze({ freqStart: 780, freqEnd: 420, durationMs: 22, gain: 0.045, type: "triangle" }),
  "toggle-on": Object.freeze({ freqStart: 520, freqEnd: 880, durationMs: 36, gain: 0.055, type: "sine" }),
  "toggle-off": Object.freeze({ freqStart: 720, freqEnd: 430, durationMs: 34, gain: 0.05, type: "sine" }),
  snap: Object.freeze({ freqStart: 1080, freqEnd: 560, durationMs: 18, gain: 0.04, type: "triangle" }),
  success: Object.freeze({ freqStart: 660, freqEnd: 990, durationMs: 70, gain: 0.055, type: "sine" }),
  undo: Object.freeze({ freqStart: 640, freqEnd: 420, durationMs: 55, gain: 0.05, type: "sine" }),
});

/**
 * Create an opt-in, SSR-safe Web Audio tactile micro-sound controller (zero MP3/WAV assets).
 * Disabled by default until explicitly enabled or played after user gesture.
 */
export function createTactileSoundController(options = {}) {
  let enabled = options.enabled === true;
  let volume = Number.isFinite(options.volume) ? Math.min(1, Math.max(0, options.volume)) : 0.7;
  let ctx = null;

  function ensureContext() {
    if (typeof window === "undefined") return null;
    if (ctx) {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (typeof Ctor !== "function") return null;
    try {
      ctx = new Ctor();
      return ctx;
    } catch {
      return null;
    }
  }

  function play(cue = "tap") {
    if (!enabled || volume <= 0) return false;
    const profile = TACTILE_SOUND_PROFILES[cue] || TACTILE_SOUND_PROFILES.tap;
    const audio = ensureContext();
    if (!audio) return false;
    try {
      const now = audio.currentTime;
      const dur = profile.durationMs / 1000;
      const osc = audio.createOscillator();
      const gainNode = audio.createGain();
      osc.type = profile.type;
      osc.frequency.setValueAtTime(profile.freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, profile.freqEnd), now + dur);

      const peak = Math.max(0.0001, profile.gain * volume);
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(peak, now + Math.min(0.004, dur * 0.2));
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gainNode);
      gainNode.connect(audio.destination);
      osc.start(now);
      osc.stop(now + dur + 0.005);
      return true;
    } catch {
      return false;
    }
  }

  return {
    play,
    isEnabled() {
      return enabled;
    },
    setEnabled(next) {
      enabled = Boolean(next);
    },
    setVolume(next) {
      if (Number.isFinite(next)) volume = Math.min(1, Math.max(0, next));
    },
    getVolume() {
      return volume;
    },
    destroy() {
      enabled = false;
      if (ctx && typeof ctx.close === "function") {
        ctx.close().catch(() => {});
      }
      ctx = null;
    },
  };
}

let sharedTactileSound = null;

export function playTactileSound(cue = "tap", options = {}) {
  if (!sharedTactileSound) {
    sharedTactileSound = createTactileSoundController({ enabled: true, volume: options.volume ?? 0.7 });
  } else {
    sharedTactileSound.setEnabled(true);
    if (options.volume !== undefined) sharedTactileSound.setVolume(options.volume);
  }
  return sharedTactileSound.play(cue);
}

/**
 * Observe inner content height changes and smoothly morph container height (Family-drawer physics).
 * Respects prefers-reduced-motion and cleans up ResizeObserver + inline styles on destroy.
 */
export function observeFluidHeight(containerEl, innerEl, options = {}) {
  if (!containerEl || !innerEl) return () => {};
  const durationMs = Number.isFinite(options.durationMs) ? Math.max(60, options.durationMs) : 220;
  const easing = typeof options.easing === "string" && options.easing ? options.easing : "cubic-bezier(0.22, 1, 0.36, 1)";
  let initialized = false;
  let rafId = 0;

  const prefersReduced = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const applyHeight = (nextHeight) => {
    if (!Number.isFinite(nextHeight) || nextHeight < 0) return;
    const px = `${Math.round(nextHeight * 10) / 10}px`;
    if (!initialized || prefersReduced()) {
      containerEl.style.transition = "";
      containerEl.style.height = px;
      initialized = true;
      return;
    }
    containerEl.style.overflow = "hidden";
    containerEl.style.transition = `height ${durationMs}ms ${easing}`;
    containerEl.style.height = px;
  };

  const measure = () => {
    const rect = innerEl.getBoundingClientRect?.();
    const h = rect && rect.height ? rect.height : innerEl.offsetHeight || 0;
    applyHeight(h);
  };

  measure();

  let ro = null;
  if (typeof ResizeObserver === "function") {
    ro = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      const boxH = entry?.borderBoxSize?.[0]?.blockSize ?? entry?.contentRect?.height;
      if (typeof requestAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          if (Number.isFinite(boxH)) applyHeight(boxH);
          else measure();
        });
      } else if (Number.isFinite(boxH)) {
        applyHeight(boxH);
      } else {
        measure();
      }
    });
    ro.observe(innerEl);
  }

  return () => {
    if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    ro?.disconnect();
    containerEl.style.removeProperty("height");
    containerEl.style.removeProperty("transition");
    containerEl.style.removeProperty("overflow");
  };
}

export const HAPTIC_PATTERNS = Object.freeze({
  light: Object.freeze([8]),
  selection: Object.freeze([10]),
  medium: Object.freeze([18]),
  heavy: Object.freeze([32]),
  success: Object.freeze([12, 36, 18]),
  warning: Object.freeze([20, 40, 20]),
  error: Object.freeze([28, 36, 28, 36, 40]),
});

/**
 * Trigger an SSR-safe tactile haptic vibration pattern (Web Haptics / Vibration API).
 * Silently returns false on unsupported devices or under prefers-reduced-motion unless force=true.
 */
export function triggerHaptic(pattern = "selection", options = {}) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return false;
  }
  const prefersReduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced && options.force !== true) return false;

  let seq;
  if (typeof pattern === "string") {
    seq = [...(HAPTIC_PATTERNS[pattern] || HAPTIC_PATTERNS.selection)];
  } else if (typeof pattern === "number" && Number.isFinite(pattern)) {
    seq = [Math.min(400, Math.max(0, Math.round(pattern)))];
  } else if (Array.isArray(pattern)) {
    seq = pattern
      .slice(0, 8)
      .map((n) => (Number.isFinite(n) ? Math.min(400, Math.max(0, Math.round(n))) : 0));
  } else {
    seq = [...HAPTIC_PATTERNS.selection];
  }
  if (!seq.length) return false;
  try {
    return Boolean(navigator.vibrate(seq));
  } catch {
    return false;
  }
}

function segmentMorphUnits(text, granularity) {
  const str = String(text ?? "");
  if (!str) return [];
  if (granularity === "char") {
    return Array.from(str);
  }
  // Word granularity: keep Latin/numeric runs intact, split CJK ideographs & punctuation cleanly, preserve spaces.
  return str.match(/[A-Za-z0-9_.'’+-]+|\s+|[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]|[^\sA-Za-z0-9_.'’+-]/g) ?? [];
}

/**
 * Compute stable-keyed morph text tokens via LCS diff (inspired by lochie/torph, zero dependencies).
 * Shared substrings retain identical keys so layout/CSS transitions glide smoothly while changed tokens morph in.
 */
export function computeMorphTextTokens(prevText, nextText, options = {}) {
  const granularity = options.granularity === "char" ? "char" : "word";
  const includeExiting = options.includeExiting === true;
  const prevUnits = segmentMorphUnits(prevText, granularity);
  const nextUnits = segmentMorphUnits(nextText, granularity);

  if (nextUnits.length === 0 && !includeExiting) return [];
  if (prevUnits.length === 0) {
    const seen = new Map();
    return nextUnits.map((unit, index) => {
      const occ = (seen.get(unit) ?? 0) + 1;
      seen.set(unit, occ);
      return { key: `n:${unit}:${occ}`, text: unit, state: "stay", index };
    });
  }
  // Guard DP size for very long paragraphs
  if (prevUnits.length * nextUnits.length > 40000) {
    return [{ key: `swap:${nextText}`, text: String(nextText ?? ""), state: "enter", index: 0 }];
  }

  const m = prevUnits.length;
  const n = nextUnits.length;
  const dp = new Uint16Array((m + 1) * (n + 1));
  const stride = n + 1;
  for (let i = m - 1; i >= 0; i--) {
    const row = i * stride;
    const nextRow = (i + 1) * stride;
    for (let j = n - 1; j >= 0; j--) {
      if (prevUnits[i] === nextUnits[j]) {
        dp[row + j] = dp[nextRow + j + 1] + 1;
      } else {
        const down = dp[nextRow + j];
        const right = dp[row + j + 1];
        dp[row + j] = down >= right ? down : right;
      }
    }
  }

  const tokens = [];
  const staySeen = new Map();
  const enterSeen = new Map();
  const exitSeen = new Map();
  let i = 0;
  let j = 0;
  let outIndex = 0;
  while (i < m && j < n) {
    if (prevUnits[i] === nextUnits[j]) {
      const unit = nextUnits[j];
      const occ = (staySeen.get(unit) ?? 0) + 1;
      staySeen.set(unit, occ);
      tokens.push({ key: `s:${unit}:${occ}`, text: unit, state: "stay", index: outIndex++ });
      i++;
      j++;
    } else if (dp[(i + 1) * stride + j] >= dp[i * stride + j + 1]) {
      if (includeExiting) {
        const unit = prevUnits[i];
        const occ = (exitSeen.get(unit) ?? 0) + 1;
        exitSeen.set(unit, occ);
        tokens.push({ key: `x:${unit}:${occ}`, text: unit, state: "exit", index: outIndex++ });
      }
      i++;
    } else {
      const unit = nextUnits[j];
      const occ = (enterSeen.get(unit) ?? 0) + 1;
      enterSeen.set(unit, occ);
      tokens.push({ key: `e:${unit}:${occ}`, text: unit, state: "enter", index: outIndex++ });
      j++;
    }
  }
  while (includeExiting && i < m) {
    const unit = prevUnits[i++];
    const occ = (exitSeen.get(unit) ?? 0) + 1;
    exitSeen.set(unit, occ);
    tokens.push({ key: `x:${unit}:${occ}`, text: unit, state: "exit", index: outIndex++ });
  }
  while (j < n) {
    const unit = nextUnits[j++];
    const occ = (enterSeen.get(unit) ?? 0) + 1;
    enterSeen.set(unit, occ);
    tokens.push({ key: `e:${unit}:${occ}`, text: unit, state: "enter", index: outIndex++ });
  }
  return tokens;
}
