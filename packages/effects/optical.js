import { observeActivity, clampNumber as clamp } from "./index.js";

// Token exception: optical canvas scene palette. Canvas 2D cannot resolve
// var(--ui-*), and these scenes are fixed light/dark artwork (dock, command
// bar, vernier, magnifier, morph button, resonator), so their colors are
// artistic parameters named once here instead of scattered literals.
// `success` mirrors the canonical light --ui-success value because the
// complete check/halo sits on the always-light morph capsule; do not
// substitute a Tailwind green for it.
const OPTICAL_PALETTE = Object.freeze({
  ink: "#0f172a",
  slate: "#475569",
  muted: "#64748b",
  fog: "#94a3b8",
  paper: "#ffffff",
  dockSurface: "#fafbfc",
  snow: "#f8fafc",
  kbdInk: "#cbd5e1",
  void: "#06070a",
  vernierBg: "#08090c",
  commandCard: "#11141b",
  morphDark: "#0c0e14",
  morphLight: "#f7f8fa",
  sky: "#38bdf8",
  skySoft: "#7dd3fc",
  skyDeep: "#0ea5e9",
  skyPale: "#e0f2fe",
  success: "#176d43",
});

function opticalAlpha(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

const clamp01 = (v) => clamp(v, 0, 1, 0);

export function quinticEaseOut(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
}

export function springOvershoot(t) {
  const x = clamp01(t);
  if (x === 0 || x === 1) return x;
  return 1 - Math.exp(-6.5 * x) * Math.cos(10.5 * x);
}

/**
 * Exact Euclidean arc-length parameterization of a rounded rectangle contour.
 * Returns normalized perimeter coordinates, tangent (tx, ty) and outward normal (nx, ny).
 */
export function sampleRoundedRectPerimeter(w, h, r, t) {
  const width = Math.max(2, w);
  const height = Math.max(2, h);
  const radius = Math.min(Math.max(0, r), width * 0.5, height * 0.5);
  const straightX = Math.max(0, width - 2 * radius);
  const straightY = Math.max(0, height - 2 * radius);
  const arcLen = 0.5 * Math.PI * radius;
  const total = 2 * straightX + 2 * straightY + 4 * arcLen;
  if (total <= 0) return { x: 0, y: 0, tx: 1, ty: 0, nx: 0, ny: -1 };

  let s = (((t % 1) + 1) % 1) * total;

  if (s <= straightX) {
    return { x: radius + s, y: 0, tx: 1, ty: 0, nx: 0, ny: -1 };
  }
  s -= straightX;

  if (s <= arcLen && radius > 0) {
    const a = -Math.PI * 0.5 + (s / arcLen) * (Math.PI * 0.5);
    const c = Math.cos(a), sn = Math.sin(a);
    return {
      x: width - radius + c * radius,
      y: radius + sn * radius,
      tx: -sn,
      ty: c,
      nx: c,
      ny: sn,
    };
  }
  s -= arcLen;

  if (s <= straightY) {
    return { x: width, y: radius + s, tx: 0, ty: 1, nx: 1, ny: 0 };
  }
  s -= straightY;

  if (s <= arcLen && radius > 0) {
    const a = (s / arcLen) * (Math.PI * 0.5);
    const c = Math.cos(a), sn = Math.sin(a);
    return {
      x: width - radius + c * radius,
      y: height - radius + sn * radius,
      tx: -sn,
      ty: c,
      nx: c,
      ny: sn,
    };
  }
  s -= arcLen;

  if (s <= straightX) {
    return { x: width - radius - s, y: height, tx: -1, ty: 0, nx: 0, ny: 1 };
  }
  s -= straightX;

  if (s <= arcLen && radius > 0) {
    const a = Math.PI * 0.5 + (s / arcLen) * (Math.PI * 0.5);
    const c = Math.cos(a), sn = Math.sin(a);
    return {
      x: radius + c * radius,
      y: height - radius + sn * radius,
      tx: -sn,
      ty: c,
      nx: c,
      ny: sn,
    };
  }
  s -= arcLen;

  if (s <= straightY) {
    return { x: 0, y: height - radius - s, tx: 0, ty: -1, nx: -1, ny: 0 };
  }
  s -= straightY;

  if (radius > 0) {
    const a = Math.PI + Math.min(1, s / Math.max(1e-6, arcLen)) * (Math.PI * 0.5);
    const c = Math.cos(a), sn = Math.sin(a);
    return {
      x: radius + c * radius,
      y: radius + sn * radius,
      tx: -sn,
      ty: c,
      nx: c,
      ny: sn,
    };
  }
  return { x: radius, y: 0, tx: 1, ty: 0, nx: 0, ny: -1 };
}

/**
 * Gaussian magnetic vernier response for a tick at signed normalized distance from pointer.
 */
export function computeVernierTick(signedDistance, sigma = 0.085) {
  const sig = Math.max(0.01, sigma);
  const d = Number.isFinite(signedDistance) ? signedDistance : 0;
  const g = Math.exp(-(d * d) / (2 * sig * sig));
  const pushRamp = 1 - Math.exp(-Math.abs(d) / (sig * 0.45));
  return {
    weight: g,
    heightBoost: g,
    brightness: 0.28 + 0.72 * g,
    pushOffset: d === 0 ? 0 : Math.sign(d) * g * pushRamp,
  };
}

/**
 * Closed figure-8 Lissajous orbit sampler in normalized [0, 1] viewport coordinates.
 */
export function sampleLissajous(t, rx = 0.27, ry = 0.19) {
  const phase = (((t % 1) + 1) % 1) * Math.PI * 2;
  return {
    x: 0.5 + rx * Math.sin(phase),
    y: 0.5 + ry * Math.sin(phase * 2),
  };
}

const QUAD_VERTEX = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

function createStaticTexWebGL(canvas, fragmentSource) {
  let gl;
  try {
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, QUAD_VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  return {
    gl,
    program,
    buffer,
    texture,
    uniform(name) {
      return gl.getUniformLocation(program, name);
    },
    uploadOnce(sourceCanvas) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sourceCanvas,
      );
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension?.("WEBGL_lose_context")?.loseContext?.();
    },
  };
}

function createHostLoop(host, initial, callbacks) {
  let options = { paused: false, ...initial };
  let frame = 0;
  let wakeRaf = 0;
  let last = 0;
  let elapsed = 0;
  let active = true;
  let disposed = false;
  let dirtyStatic = true;
  let needsMeasure = true;
  let hasRendered = false;
  let width = 320;
  let height = 160;
  let dpr = 1;
  let hostRect = { left: 0, top: 0, width: 320, height: 160 };

  const canvas = document.createElement("canvas");
  canvas.className = "ui-optical-canvas";
  host.replaceChildren(canvas);

  const refreshRect = () => {
    const rect = host.getBoundingClientRect?.() ?? { left: 0, top: 0, width: 320, height: 160 };
    hostRect = {
      left: Number(rect.left) || 0,
      top: Number(rect.top) || 0,
      width: Number(rect.width) || width,
      height: Number(rect.height) || height,
    };
    return hostRect;
  };

  const measure = () => {
    const rect = refreshRect();
    const nextW = Math.max(120, Math.round(rect.width || 320));
    const nextH = Math.max(96, Math.round(rect.height || 160));
    const nextDpr = Math.min(2, window.devicePixelRatio || 1);
    if (
      nextW !== width ||
      nextH !== height ||
      nextDpr !== dpr ||
      canvas.width !== Math.round(nextW * nextDpr)
    ) {
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      dirtyStatic = true;
    }
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(wakeRaf);
    frame = 0;
    wakeRaf = 0;
    last = 0;
  };

  const isReducedMotion = () =>
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  const markStaticDirty = () => {
    dirtyStatic = true;
  };

  const renderNow = (dt) => {
    if (disposed) return;
    if (needsMeasure || canvas.width === 0 || canvas.height === 0) {
      measure();
      needsMeasure = false;
    }
    if (dirtyStatic) {
      callbacks.onResize?.(width, height, dpr);
      dirtyStatic = false;
    }
    callbacks.onFrame?.({
      width,
      height,
      dpr,
      dt,
      elapsed,
      active,
      options,
      canvas,
      isReducedMotion,
      markStaticDirty,
    });
    hasRendered = true;
  };

  const step = (stamp) => {
    frame = 0;
    if (disposed || !host.isConnected) return;
    const dt = last ? Math.min((stamp - last) * 0.001, 0.05) : 0.016;
    last = stamp;
    elapsed += dt;
    renderNow(dt);
    const keepRunning =
      !disposed &&
      host.isConnected &&
      ((active && !options.paused && !isReducedMotion()) || callbacks.needsTick?.());
    if (keepRunning) frame = requestAnimationFrame(step);
  };

  const wake = () => {
    if (disposed || !host.isConnected) return;
    if (wakeRaf) {
      cancelAnimationFrame(wakeRaf);
      wakeRaf = 0;
    }
    renderNow(0);
    const shouldAnimate =
      (active && !options.paused && !isReducedMotion()) || callbacks.needsTick?.();
    if (shouldAnimate && !frame) frame = requestAnimationFrame(step);
  };

  const scheduleWake = () => {
    if (disposed || !host.isConnected || frame || wakeRaf) return;
    wakeRaf = requestAnimationFrame(() => {
      wakeRaf = 0;
      wake();
    });
  };

  measure();
  callbacks.onInit?.(canvas, {
    wake,
    scheduleWake,
    refreshRect,
    getRect: () => hostRect,
    markStaticDirty,
    isReducedMotion,
    getSize: () => ({ width, height, dpr }),
  });

  const ro =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          needsMeasure = true;
          dirtyStatic = true;
          scheduleWake();
        })
      : null;
  ro?.observe(host);

  const stopActivity = observeActivity(host, (visible) => {
    active = visible;
    const nextPaused = String(!(active && !options.paused));
    if (host.dataset.paused !== nextPaused) {
      host.dataset.paused = nextPaused;
    }
    if (active && !options.paused) wake();
    else {
      stop();
      if (!hasRendered) renderNow(0);
    }
  });

  return {
    canvas,
    wake,
    scheduleWake,
    refreshRect,
    getRect: () => hostRect,
    markStaticDirty,
    isReducedMotion,
    getState: () => ({ width, height, dpr, active, elapsed, options }),
    update(next = {}) {
      const prevPaused = options.paused;
      options = { ...options, ...next };
      const changedStatic = callbacks.onUpdate?.(options, next);
      if (changedStatic) dirtyStatic = true;
      if (prevPaused !== options.paused) {
        host.dataset.paused = String(!(active && !options.paused));
      }
      wake();
    },
    destroy() {
      disposed = true;
      stop();
      stopActivity();
      ro?.disconnect();
      callbacks.onDestroy?.();
      canvas.remove();
    },
  };
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

function drawLinearDockIcon(ctx, id, cx, cy, size, active) {
  const s = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = active ? 2.1 : 1.75;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = active ? OPTICAL_PALETTE.ink : OPTICAL_PALETTE.slate;

  if (id === "home") {
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, -s * 0.08);
    ctx.lineTo(0, -s * 0.82);
    ctx.lineTo(s * 0.85, -s * 0.08);
    ctx.moveTo(-s * 0.62, -s * 0.25);
    ctx.lineTo(-s * 0.62, s * 0.72);
    ctx.lineTo(s * 0.62, s * 0.72);
    ctx.lineTo(s * 0.62, -s * 0.25);
    ctx.stroke();
  } else if (id === "search") {
    ctx.beginPath();
    ctx.arc(-s * 0.14, -s * 0.14, s * 0.55, 0, Math.PI * 2);
    ctx.moveTo(s * 0.27, s * 0.27);
    ctx.lineTo(s * 0.78, s * 0.78);
    ctx.stroke();
  } else if (id === "optics") {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.16, -s * 0.18, s * 0.26, Math.PI * 0.9, Math.PI * 1.65);
    ctx.stroke();
  } else {
    for (let row = -1; row <= 1; row += 2) {
      const y = row * s * 0.36;
      const knobX = row < 0 ? -s * 0.25 : s * 0.28;
      ctx.beginPath();
      ctx.moveTo(-s * 0.8, y);
      ctx.lineTo(s * 0.8, y);
      ctx.stroke();
      ctx.fillStyle = OPTICAL_PALETTE.paper;
      ctx.beginPath();
      ctx.arc(knobX, y, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

const LIQUID_DOCK_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_lensCenter;
uniform vec2 u_lensHalf;
uniform float u_lensRadius;
out vec4 outColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 sdGrad(vec2 p, vec2 b, float r) {
  float e = 1.0;
  float dx = sdRoundBox(p + vec2(e, 0.0), b, r) - sdRoundBox(p - vec2(e, 0.0), b, r);
  float dy = sdRoundBox(p + vec2(0.0, e), b, r) - sdRoundBox(p - vec2(0.0, e), b, r);
  return normalize(vec2(dx, dy) + vec2(1e-5));
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 baseCol = texture(u_tex, v_uv);

  vec2 p = px - u_lensCenter;
  float r = min(u_lensRadius, min(u_lensHalf.x, u_lensHalf.y));
  float d = sdRoundBox(p, u_lensHalf, r);

  // Soft elevation shadow beneath liquid capsule
  float shDist = sdRoundBox(p - vec2(0.0, -5.0), u_lensHalf + vec2(2.0), r);
  float shadow = smoothstep(22.0, -2.0, shDist) * 0.10;
  vec3 col = mix(baseCol.rgb, vec3(0.06, 0.09, 0.14), shadow * step(0.0, d));

  if (d < 2.0) {
    float mask = smoothstep(1.5, -1.2, d);
    vec2 grad = sdGrad(p, u_lensHalf, r);
    float edgeZone = smoothstep(22.0, 0.0, -d);
    float lensMag = 1.0 - 0.11 * (1.0 - edgeZone * 0.55);

    vec2 centered = (px - u_lensCenter) / u_res;
    vec2 magUv = (u_lensCenter / u_res) + centered * lensMag;
    vec2 edgeShift = -grad * edgeZone * (7.5 / u_res);

    // 1.12 / 1.00 / 0.88 RGB dispersion along convex capsule rim
    vec2 uvR = clamp(magUv + edgeShift * 1.12, 0.001, 0.999);
    vec2 uvG = clamp(magUv + edgeShift * 1.00, 0.001, 0.999);
    vec2 uvB = clamp(magUv + edgeShift * 0.88, 0.001, 0.999);

    vec3 refracted = vec3(
      texture(u_tex, uvR).r,
      texture(u_tex, uvG).g,
      texture(u_tex, uvB).b
    );

    // Dual-direction Fresnel highlights (top-left primary + bottom-right rim reflection)
    float fresnelA = pow(clamp(dot(grad, normalize(vec2(-0.65, 0.76))), 0.0, 1.0), 2.2);
    float fresnelB = pow(clamp(dot(grad, normalize(vec2(0.55, -0.83))), 0.0, 1.0), 2.6);
    float rim = smoothstep(5.5, 0.0, abs(d + 1.0));

    vec3 glass = refracted;
    glass = mix(glass, vec3(0.95, 0.98, 1.0), 0.14);
    glass += vec3(0.98, 0.99, 1.0) * (fresnelA * 0.52 + fresnelB * 0.28) * edgeZone;
    glass = mix(glass, vec3(0.75, 0.84, 0.96), rim * 0.22);
    col = mix(col, glass, mask);
  }

  outColor = vec4(col, 1.0);
}`;

/**
 * 1. Liquid Glass Floating Dock (WebGL2 capsule SDF + single HiDPI texture upload + 22% velocity stretch + RGB 1.12/1.00/0.88 dispersion).
 */
export function mountLiquidGlassDock(host, initial = {}) {
  const defaultItems = [
    { id: "home", label: "首页" },
    { id: "search", label: "搜索" },
    { id: "optics", label: "光学" },
    { id: "settings", label: "设置" },
  ];
  let items = Array.isArray(initial.items) && initial.items.length ? initial.items : defaultItems;
  let activeIndex = clamp(initial.activeIndex ?? 0, 0, items.length - 1, 0);
  let startPos = activeIndex;
  let currentPos = activeIndex;
  let targetPos = activeIndex;
  let animProgress = 1;
  let velocity = 0;
  let lastManualAt = -10;

  let baseCanvas = null;
  let baseCtx = null;
  let webgl = null;
  let slotCoords = [];
  let dockRect = { x: 0, y: 0, w: 0, h: 0 };

  const rebuildStaticBase = (w, h, dpr) => {
    if (!baseCanvas) {
      baseCanvas = document.createElement("canvas");
      baseCtx = baseCanvas.getContext("2d");
    }
    baseCanvas.width = Math.round(w * dpr);
    baseCanvas.height = Math.round(h * dpr);
    if (!baseCtx) return;

    const ctx = baseCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = OPTICAL_PALETTE.paper;
    ctx.fillRect(0, 0, w, h);

    const dockW = Math.min(w - 32, Math.max(236, items.length * 64 + 24));
    const dockH = Math.min(h - 32, 66);
    const dockX = (w - dockW) * 0.5;
    const dockY = (h - dockH) * 0.5;
    dockRect = { x: dockX, y: dockY, w: dockW, h: dockH };

    ctx.save();
    ctx.shadowColor = opticalAlpha(OPTICAL_PALETTE.ink, 0.08);
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    drawRoundedRectPath(ctx, dockX, dockY, dockW, dockH, dockH * 0.5);
    ctx.fillStyle = OPTICAL_PALETTE.dockSurface;
    ctx.fill();
    ctx.restore();

    drawRoundedRectPath(ctx, dockX, dockY, dockW, dockH, dockH * 0.5);
    ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.ink, 0.11);
    ctx.lineWidth = 1;
    ctx.stroke();

    const step = (dockW - 24) / items.length;
    slotCoords = items.map((item, idx) => {
      const cx = dockX + 12 + step * (idx + 0.5);
      const cy = dockY + dockH * 0.5;
      drawLinearDockIcon(ctx, item.id, cx, cy, 24, idx === activeIndex);
      return { cx, cy, step };
    });

    webgl?.uploadOnce(baseCanvas);
  };

  let ctrl;
  const selectIndex = (nextIdx, isManual = true) => {
    const idx = clamp(nextIdx, 0, items.length - 1, 0);
    if (isManual) lastManualAt = ctrl.getState().elapsed;
    if (idx === activeIndex && targetPos === idx) return;
    activeIndex = idx;
    startPos = currentPos;
    targetPos = idx;
    animProgress = ctrl.isReducedMotion() ? 1 : 0;
    if (animProgress === 1) currentPos = targetPos;
    ctrl.getState().options.onSelect?.(idx, items[idx]);
    ctrl.markStaticDirty();
    ctrl.wake();
  };

  const onPointerDown = (event) => {
    const rect = ctrl.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slotCoords.length; i++) {
      const d = Math.abs(px - slotCoords[i].cx);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    selectIndex(best);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectIndex((activeIndex + 1) % items.length);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectIndex((activeIndex - 1 + items.length) % items.length);
    }
  };

  ctrl = createHostLoop(host, initial, {
    needsTick: () => animProgress < 1,
    onInit(canvas) {
      host.dataset.optical = "liquid-glass-dock";
      if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "0");
      webgl = createStaticTexWebGL(canvas, LIQUID_DOCK_FRAG);
      canvas.addEventListener("pointerdown", onPointerDown);
      host.addEventListener("keydown", onKeyDown);
    },
    onResize(w, h, dpr) {
      rebuildStaticBase(w, h, dpr);
    },
    onUpdate(next, patch) {
      if (Array.isArray(patch.items) && patch.items.length) {
        items = patch.items;
      }
      if (typeof patch.activeIndex === "number") {
        const clamped = clamp(patch.activeIndex, 0, items.length - 1, 0);
        if (clamped !== targetPos) {
          activeIndex = clamped;
          startPos = currentPos;
          targetPos = clamped;
          animProgress = ctrl.isReducedMotion() ? 1 : 0;
        }
      }
      return Boolean(patch.items || typeof patch.activeIndex === "number");
    },
    onFrame({ width, height, dpr, dt, elapsed, active, options, canvas, isReducedMotion, markStaticDirty }) {
      const prevPos = currentPos;
      if (animProgress < 1) {
        animProgress = Math.min(1, animProgress + (dt || 0.016) * 2.5);
        const eased = quinticEaseOut(animProgress);
        currentPos = startPos + (targetPos - startPos) * eased;
        velocity = dt > 0 ? (currentPos - prevPos) / dt : 0;
      } else {
        velocity *= 0.72;
        if (
          active &&
          !options.paused &&
          initial.autoCycle !== false &&
          elapsed - lastManualAt > 5.0
        ) {
          // Gentle auto demo cycle when idle if user did not fix activeIndex
          const cycleSec = Math.floor(elapsed / 2.6);
          const demoIdx = cycleSec % items.length;
          if (options.activeIndex === undefined && demoIdx !== targetPos) {
            activeIndex = demoIdx;
            startPos = currentPos;
            targetPos = demoIdx;
            animProgress = isReducedMotion() ? 1 : 0;
            markStaticDirty();
            rebuildStaticBase(width, height, dpr);
          }
        }
      }

      const stretch = clamp(Math.abs(velocity) * 0.048, 0, 0.22);
      const step = slotCoords[0]?.step ?? 58;
      const lensX =
        dockRect.x + 12 + step * (currentPos + 0.5);
      const lensY = dockRect.y + dockRect.h * 0.5;
      const halfW = (step * 0.45) * (1 + stretch);
      const halfH = dockRect.h * 0.41 * (1 - stretch * 0.22);

      if (webgl) {
        const { gl, program, uniform } = webgl;
        gl.viewport(0, 0, width * dpr, height * dpr);
        gl.useProgram(program);
        gl.uniform2f(uniform("u_res"), width * dpr, height * dpr);
        gl.uniform2f(uniform("u_lensCenter"), lensX * dpr, (height - lensY) * dpr);
        gl.uniform2f(uniform("u_lensHalf"), halfW * dpr, halfH * dpr);
        gl.uniform1f(uniform("u_lensRadius"), halfH * dpr);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (baseCanvas) {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(baseCanvas, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawRoundedRectPath(ctx, lensX - halfW, lensY - halfH, halfW * 2, halfH * 2, halfH);
        ctx.fillStyle = opticalAlpha(OPTICAL_PALETTE.paper, 0.42);
        ctx.fill();
        ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.sky, 0.55);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    onDestroy() {
      ctrl.canvas.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("keydown", onKeyDown);
      webgl?.destroy();
      webgl = null;
    },
  });

  return {
    update: (next) => ctrl.update(next),
    select: selectIndex,
    destroy: () => ctrl.destroy(),
  };
}

/**
 * 2. Optical Sweep Command Bar (Dark canvas dot matrix + arc-length sky-white beam + 3-beat copy/kbd).
 */
export function mountOpticalCommandBar(host, initial = {}) {
  const defaultCommands = [
    { cmd: "Search optical components", kbd: "⌘ K" },
    { cmd: "Switch theme tokens", kbd: "⌘ T" },
    { cmd: "Sync WebGL shader presets", kbd: "⌘ O" },
  ];
  let commands =
    Array.isArray(initial.commands) && initial.commands.length
      ? initial.commands
      : defaultCommands;
  let beat = 0;
  let beamT = 0;
  let lastBeatStamp = 0;
  let beatFade = 1;

  const onPointerDown = () => {
    beat = (beat + 1) % commands.length;
    beatFade = 0;
    ctrl.getState().options.onCommand?.(beat, commands[beat]);
    ctrl.wake();
  };

  let ctrl;
  ctrl = createHostLoop(host, initial, {
    onInit(canvas) {
      host.dataset.optical = "optical-command-bar";
      if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "0");
      canvas.addEventListener("pointerdown", onPointerDown);
    },
    onUpdate(next, patch) {
      if (Array.isArray(patch.commands) && patch.commands.length) {
        commands = patch.commands;
        beat = beat % commands.length;
      }
    },
    onFrame({ width, height, dpr, dt, elapsed, active, options, canvas, isReducedMotion }) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reduced = isReducedMotion();
      if (active && !options.paused && !reduced) {
        beamT = (beamT + dt * 0.42) % 1;
        if (elapsed - lastBeatStamp >= 1.75) {
          lastBeatStamp = elapsed;
          beat = (beat + 1) % commands.length;
          beatFade = 0;
        }
        beatFade = Math.min(1, beatFade + dt * 4.5);
      } else {
        beatFade = 1;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = OPTICAL_PALETTE.void;
      ctx.fillRect(0, 0, width, height);

      // Subtle dot matrix backdrop
      ctx.fillStyle = opticalAlpha(OPTICAL_PALETTE.fog, 0.14);
      const gap = 18;
      for (let x = gap * 0.5; x < width; x += gap) {
        for (let y = gap * 0.5; y < height; y += gap) {
          ctx.fillRect(x, y, 1, 1);
        }
      }

      const cardW = Math.min(width - 28, 360);
      const cardH = 54;
      const cardR = 16;
      const cardX = (width - cardW) * 0.5;
      const cardY = (height - cardH) * 0.5;

      // Ambient outer bloom
      const head = sampleRoundedRectPerimeter(cardW, cardH, cardR, beamT);
      const hx = cardX + head.x;
      const hy = cardY + head.y;
      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 44);
      glow.addColorStop(0, opticalAlpha(OPTICAL_PALETTE.sky, 0.28));
      glow.addColorStop(1, opticalAlpha(OPTICAL_PALETTE.sky, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(cardX - 48, cardY - 48, cardW + 96, cardH + 96);

      // Dark glass command bar card + 1px hairline
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
      ctx.fillStyle = opticalAlpha(OPTICAL_PALETTE.commandCard, 0.94);
      ctx.fill();
      ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.paper, 0.12);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Arc-length sweeping sky-blue to pure-white highlight beam
      const samples = 26;
      const trailSpan = 0.22;
      ctx.lineCap = "round";
      for (let i = 0; i < samples; i++) {
        const f0 = i / samples;
        const f1 = (i + 1) / samples;
        const p0 = sampleRoundedRectPerimeter(cardW, cardH, cardR, beamT - (1 - f0) * trailSpan);
        const p1 = sampleRoundedRectPerimeter(cardW, cardH, cardR, beamT - (1 - f1) * trailSpan);
        ctx.beginPath();
        ctx.moveTo(cardX + p0.x, cardY + p0.y);
        ctx.lineTo(cardX + p1.x, cardY + p1.y);
        const alpha = f1 * f1 * 0.95;
        ctx.strokeStyle =
          f1 > 0.72
            ? opticalAlpha(OPTICAL_PALETTE.paper, alpha)
            : opticalAlpha(OPTICAL_PALETTE.sky, alpha);
        ctx.lineWidth = 1.2 + f1 * 1.4;
        ctx.stroke();
      }

      // Starburst flare at beam head
      ctx.save();
      ctx.translate(hx, hy);
      ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.paper, 0.85);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
      ctx.fillStyle = OPTICAL_PALETTE.paper;
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Prompt icon + crisp rhythmic text + kbd capsule
      const current = commands[beat] ?? defaultCommands[0];
      const slideY = (1 - quinticEaseOut(beatFade)) * 6;
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.75 * quinticEaseOut(beatFade);
      ctx.fillStyle = OPTICAL_PALETTE.sky;
      ctx.beginPath();
      ctx.arc(cardX + 20, cardY + cardH * 0.5, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = OPTICAL_PALETTE.snow;
      ctx.font = '500 13px "Geist", "Noto Sans SC", system-ui, sans-serif';
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText(current.cmd, cardX + 32, cardY + cardH * 0.5 + slideY);

      const kbdW = 46;
      const kbdH = 24;
      const kbdX = cardX + cardW - kbdW - 14;
      const kbdY = cardY + (cardH - kbdH) * 0.5;
      drawRoundedRectPath(ctx, kbdX, kbdY, kbdW, kbdH, 7);
      ctx.fillStyle = opticalAlpha(OPTICAL_PALETTE.paper, 0.08);
      ctx.fill();
      ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.paper, 0.14);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = OPTICAL_PALETTE.kbdInk;
      ctx.font = '500 11px "Geist Mono", "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText(current.kbd, kbdX + kbdW * 0.5, cardY + cardH * 0.5 + 0.5);
      ctx.restore();
    },
    onDestroy() {
      ctrl.canvas.removeEventListener("pointerdown", onPointerDown);
    },
  });

  return {
    update: (next) => ctrl.update(next),
    nextBeat: onPointerDown,
    destroy: () => ctrl.destroy(),
  };
}

/**
 * 3. Precision Magnetic Vernier Scale (49 hairline ticks + Gaussian magnetic stretch + 16.0mm..85.0mm readout).
 */
export function mountMagneticVernier(host, initial = {}) {
  const minMm = Number.isFinite(initial.minMm) ? initial.minMm : 16;
  const maxMm = Number.isFinite(initial.maxMm) ? initial.maxMm : 85;
  let targetNorm = initial.valueMm !== undefined
    ? clamp01((initial.valueMm - minMm) / (maxMm - minMm))
    : 0.35;
  let currentNorm = targetNorm;
  let velocity = 0;
  let dragging = false;

  const tickCount = 49;
  const readMm = (norm) => minMm + clamp01(norm) * (maxMm - minMm);

  const clientXToNorm = (clientX, refresh = false) => {
    const rect = refresh ? ctrl.refreshRect() : ctrl.getRect();
    const pad = 28;
    const span = Math.max(40, rect.width - pad * 2);
    return clamp01((clientX - rect.left - pad) / span);
  };

  let ctrl;
  const onPointerDown = (event) => {
    dragging = true;
    ctrl.canvas.setPointerCapture?.(event.pointerId);
    targetNorm = clientXToNorm(event.clientX, true);
    currentNorm = targetNorm;
    velocity = 0;
    ctrl.getState().options.onChange?.(Number(readMm(currentNorm).toFixed(1)));
    ctrl.wake();
  };

  const onPointerMove = (event) => {
    if (!dragging) return;
    const prev = currentNorm;
    targetNorm = clientXToNorm(event.clientX, false);
    velocity = (targetNorm - prev) * 18;
    currentNorm = targetNorm;
    ctrl.getState().options.onChange?.(Number(readMm(currentNorm).toFixed(1)));
    ctrl.scheduleWake();
  };

  const onPointerUp = (event) => {
    if (!dragging) return;
    dragging = false;
    ctrl.canvas.releasePointerCapture?.(event.pointerId);
    ctrl.wake();
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      targetNorm = clamp01(targetNorm + 0.04);
      currentNorm = targetNorm;
      ctrl.getState().options.onChange?.(Number(readMm(currentNorm).toFixed(1)));
      ctrl.wake();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      targetNorm = clamp01(targetNorm - 0.04);
      currentNorm = targetNorm;
      ctrl.getState().options.onChange?.(Number(readMm(currentNorm).toFixed(1)));
      ctrl.wake();
    }
  };

  ctrl = createHostLoop(host, initial, {
    needsTick: () => Math.abs(velocity) > 0.001,
    onInit(canvas) {
      host.dataset.optical = "magnetic-vernier";
      if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "0");
      canvas.style.touchAction = "none";
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);
      host.addEventListener("keydown", onKeyDown);
    },
    onUpdate(next, patch) {
      if (typeof patch.valueMm === "number") {
        targetNorm = clamp01((patch.valueMm - minMm) / (maxMm - minMm));
        if (ctrl.isReducedMotion()) currentNorm = targetNorm;
      }
    },
    onFrame({ width, height, dpr, dt, elapsed, active, options, canvas, isReducedMotion }) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reduced = isReducedMotion();
      if (!dragging) {
        if (options.valueMm === undefined && active && !options.paused && !reduced) {
          targetNorm = 0.5 + 0.34 * Math.sin(elapsed * 0.95);
        }
        // Exponential damping rebound
        const damping = 1 - Math.exp(-(dt || 0.016) * 9);
        currentNorm += (targetNorm - currentNorm) * damping;
        velocity *= Math.exp(-(dt || 0.016) * 7);
      }

      const mmText = `${readMm(currentNorm).toFixed(1)} mm`;
      host.dataset.focalMm = mmText;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = OPTICAL_PALETTE.vernierBg;
      ctx.fillRect(0, 0, width, height);

      const pad = 28;
      const trackW = Math.max(80, width - pad * 2);
      const baselineY = height * 0.72;

      // Monospace focal readout above ticks
      ctx.fillStyle = OPTICAL_PALETTE.snow;
      ctx.font = '600 22px "Geist Mono", "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(mmText, width * 0.5, height * 0.28);

      ctx.fillStyle = opticalAlpha(OPTICAL_PALETTE.fog, 0.72);
      ctx.font = '500 11px "Geist Mono", "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText("16.0 — 85.0 MM · MAGNETIC VERNIER", width * 0.5, height * 0.44);

      // 49 hairline ticks with Gaussian magnification & push
      for (let i = 0; i < tickCount; i++) {
        const u = i / (tickCount - 1);
        const signedD = u - currentNorm;
        const resp = computeVernierTick(signedD, 0.082);
        const baseX = pad + u * trackW + resp.pushOffset * 7.5;
        const isMajor = i % 6 === 0;
        const baseLen = isMajor ? 18 : 11;
        const tickLen = baseLen + resp.heightBoost * 22;

        ctx.beginPath();
        ctx.moveTo(Math.round(baseX) + 0.5, baselineY - tickLen);
        ctx.lineTo(Math.round(baseX) + 0.5, baselineY);
        const c = Math.round(130 + 125 * resp.brightness);
        const b = Math.round(160 + 95 * resp.brightness);
        ctx.strokeStyle =
          resp.weight > 0.42
            ? opticalAlpha(OPTICAL_PALETTE.sky, 0.4 + 0.6 * resp.brightness)
            : `rgba(${c}, ${c + 8}, ${b}, ${0.25 + 0.65 * resp.brightness})`;
        ctx.lineWidth = resp.weight > 0.65 ? 1.5 : 1;
        ctx.stroke();
      }

      // Centered / active sky-blue cursor indicator
      const px = pad + currentNorm * trackW;
      const glow = ctx.createRadialGradient(px, baselineY - 22, 0, px, baselineY - 22, 34);
      glow.addColorStop(0, opticalAlpha(OPTICAL_PALETTE.sky, 0.28));
      glow.addColorStop(1, opticalAlpha(OPTICAL_PALETTE.sky, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(px - 36, baselineY - 58, 72, 68);

      ctx.strokeStyle = OPTICAL_PALETTE.sky;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, baselineY - 46);
      ctx.lineTo(px, baselineY + 4);
      ctx.stroke();

      ctx.fillStyle = OPTICAL_PALETTE.sky;
      ctx.beginPath();
      ctx.arc(px, baselineY - 48, 3, 0, Math.PI * 2);
      ctx.fill();
    },
    onDestroy() {
      const c = ctrl.canvas;
      c.removeEventListener("pointerdown", onPointerDown);
      c.removeEventListener("pointermove", onPointerMove);
      c.removeEventListener("pointerup", onPointerUp);
      c.removeEventListener("pointercancel", onPointerUp);
      host.removeEventListener("keydown", onKeyDown);
    },
  });

  return {
    update: (next) => ctrl.update(next),
    setFocalMm: (mm) => {
      targetNorm = clamp01((mm - minMm) / (maxMm - minMm));
      ctrl.wake();
    },
    destroy: () => ctrl.destroy(),
  };
}

const ORBITAL_MAGNIFIER_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_lensCenter;
uniform float u_lensRadius;
out vec4 outColor;

void main() {
  vec2 px = v_uv * u_res;
  vec4 baseCol = texture(u_tex, v_uv);

  vec2 delta = px - u_lensCenter;
  float rNorm = length(delta) / max(1.0, u_lensRadius);

  // Soft dynamic offset projection shadow
  vec2 shDelta = px - (u_lensCenter + vec2(4.0, -7.0));
  float shDist = length(shDelta) / max(1.0, u_lensRadius);
  float shadow = smoothstep(1.24, 0.85, shDist) * 0.12 * step(1.0, rNorm);
  vec3 col = mix(baseCol.rgb, vec3(0.06, 0.14, 0.25), shadow);

  if (rNorm < 1.0) {
    float mask = smoothstep(1.0, 0.96, rNorm);
    // Analytical spherical dome height field h = sqrt(1 - r^2)
    float domeH = sqrt(max(0.0, 1.0 - rNorm * rNorm));
    vec2 radialDir = rNorm > 1e-4 ? delta / (rNorm * u_lensRadius) : vec2(0.0);

    // Center convex magnification + steep rim dispersion gradient
    float centerMag = 1.0 - 0.28 * domeH;
    float edgeDisp = pow(rNorm, 2.2) * (10.0 / min(u_res.x, u_res.y));
    vec2 lensCenterUv = u_lensCenter / u_res;
    vec2 baseSample = lensCenterUv + ((px - u_lensCenter) / u_res) * centerMag;

    vec2 uvR = clamp(baseSample - radialDir * edgeDisp * 1.12, 0.001, 0.999);
    vec2 uvG = clamp(baseSample - radialDir * edgeDisp * 1.00, 0.001, 0.999);
    vec2 uvB = clamp(baseSample - radialDir * edgeDisp * 0.88, 0.001, 0.999);

    vec3 refracted = vec3(
      texture(u_tex, uvR).r,
      texture(u_tex, uvG).g,
      texture(u_tex, uvB).b
    );

    float fresnelTop = pow(clamp(dot(radialDir, normalize(vec2(-0.62, 0.78))), 0.0, 1.0), 2.0);
    float fresnelBot = pow(clamp(dot(radialDir, normalize(vec2(0.58, -0.81))), 0.0, 1.0), 2.4);
    float rim = smoothstep(0.72, 0.99, rNorm);

    vec3 glass = refracted;
    glass += vec3(0.97, 0.99, 1.0) * (fresnelTop * 0.48 + fresnelBot * 0.25) * rim;
    glass = mix(glass, vec3(0.74, 0.88, 1.0), smoothstep(0.95, 1.0, rNorm) * 0.45);
    col = mix(col, glass, mask);
  }

  outColor = vec4(col, 1.0);
}`;

/**
 * 4. Orbital Optical Magnifier (Pure white backdrop, tight Optics title, diffuse sky orb, Lissajous spherical lens).
 */
export function mountOrbitalMagnifier(host, initial = {}) {
  let title = initial.title || "Optics";
  let baseCanvas = null;
  let baseCtx = null;
  let webgl = null;
  let hovering = false;
  let pointerPos = { x: 0.5, y: 0.5 };
  let lensPos = { x: 0.5, y: 0.5 };
  let orbitPhase = 0;

  const rebuildStaticBase = (w, h, dpr) => {
    if (!baseCanvas) {
      baseCanvas = document.createElement("canvas");
      baseCtx = baseCanvas.getContext("2d");
    }
    baseCanvas.width = Math.round(w * dpr);
    baseCanvas.height = Math.round(h * dpr);
    if (!baseCtx) return;

    const ctx = baseCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = OPTICAL_PALETTE.paper;
    ctx.fillRect(0, 0, w, h);

    // Diffuse sky-blue orb
    const orbX = w * 0.62;
    const orbY = h * 0.54;
    const orbR = Math.min(w, h) * 0.42;
    const grad = ctx.createRadialGradient(orbX, orbY, orbR * 0.05, orbX, orbY, orbR);
    grad.addColorStop(0, opticalAlpha(OPTICAL_PALETTE.sky, 0.62));
    grad.addColorStop(0.5, opticalAlpha(OPTICAL_PALETTE.skySoft, 0.28));
    grad.addColorStop(1, opticalAlpha(OPTICAL_PALETTE.paper, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Fine reticle hairline
    ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.ink, 0.08);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, h * 0.5);
    ctx.lineTo(w - 24, h * 0.5);
    ctx.stroke();

    // Tight-tracking display title with responsive fit for narrow viewports (e.g. 390px)
    ctx.fillStyle = OPTICAL_PALETTE.ink;
    let fontSize = Math.round(clamp(w * 0.16, 20, 56));
    ctx.font = `600 ${fontSize}px "Geist", "Manrope", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "-0.045em";
    const maxTitleW = Math.max(80, w - 44);
    const measuredW = ctx.measureText?.(title)?.width ?? 0;
    if (measuredW > maxTitleW && measuredW > 0) {
      fontSize = Math.max(18, Math.floor(fontSize * (maxTitleW / measuredW)));
      ctx.font = `600 ${fontSize}px "Geist", "Manrope", system-ui, sans-serif`;
    }
    ctx.fillText(title, w * 0.5, h * 0.49, maxTitleW);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

    ctx.fillStyle = OPTICAL_PALETTE.muted;
    const subSize = w < 380 ? 9.5 : 11;
    ctx.font = `500 ${subSize}px "Geist Mono", "IBM Plex Mono", ui-monospace, monospace`;
    ctx.fillText(
      "LISSAJOUS · SPHERICAL DOME · RGB 1.12 / 1.00 / 0.88",
      w * 0.5,
      h * 0.78,
      Math.max(80, w - 32),
    );

    webgl?.uploadOnce(baseCanvas);
  };

  let ctrl;
  const onPointerEnter = () => {
    ctrl.refreshRect();
  };
  const onPointerMove = (event) => {
    hovering = true;
    const rect = ctrl.getRect();
    pointerPos.x = clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0.15, 0.85, 0.5);
    pointerPos.y = clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0.18, 0.82, 0.5);
    ctrl.scheduleWake();
  };
  const onPointerLeave = () => {
    hovering = false;
    ctrl.scheduleWake();
  };

  ctrl = createHostLoop(host, initial, {
    onInit(canvas) {
      host.dataset.optical = "orbital-magnifier";
      webgl = createStaticTexWebGL(canvas, ORBITAL_MAGNIFIER_FRAG);
      canvas.addEventListener("pointerenter", onPointerEnter, { passive: true });
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
    },
    onResize(w, h, dpr) {
      rebuildStaticBase(w, h, dpr);
    },
    onUpdate(next, patch) {
      if (typeof patch.title === "string" && patch.title !== title) {
        title = patch.title;
        return true;
      }
      return false;
    },
    onFrame({ width, height, dpr, dt, active, options, canvas, isReducedMotion }) {
      const reduced = isReducedMotion();
      if (active && !options.paused && !reduced) {
        orbitPhase = (orbitPhase + dt * 0.22) % 1;
      }
      const target = hovering ? pointerPos : sampleLissajous(orbitPhase);
      const smooth = reduced ? 1 : 1 - Math.exp(-(dt || 0.016) * (hovering ? 14 : 6));
      lensPos.x += (target.x - lensPos.x) * smooth;
      lensPos.y += (target.y - lensPos.y) * smooth;

      const cx = lensPos.x * width;
      const cy = lensPos.y * height;
      const lensR = Math.min(width, height) * 0.25;

      if (webgl) {
        const { gl, program, uniform } = webgl;
        gl.viewport(0, 0, width * dpr, height * dpr);
        gl.useProgram(program);
        gl.uniform2f(uniform("u_res"), width * dpr, height * dpr);
        gl.uniform2f(uniform("u_lensCenter"), cx * dpr, (height - cy) * dpr);
        gl.uniform1f(uniform("u_lensRadius"), lensR * dpr);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (baseCanvas) {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(baseCanvas, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.scale(1.18, 1.18);
        ctx.translate(-cx, -cy);
        ctx.drawImage(baseCanvas, 0, 0, width, height);
        ctx.restore();
        ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.sky, 0.6);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    onDestroy() {
      const c = ctrl.canvas;
      c.removeEventListener("pointerenter", onPointerEnter);
      c.removeEventListener("pointermove", onPointerMove);
      c.removeEventListener("pointerleave", onPointerLeave);
      webgl?.destroy();
      webgl = null;
    },
  });

  return {
    update: (next) => ctrl.update(next),
    destroy: () => ctrl.destroy(),
  };
}

const MORPH_CAPSULE_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_center;
uniform vec2 u_half;
uniform float u_radius;
uniform float u_morphEnergy;
uniform float u_dark;
out vec4 outColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 sdGrad(vec2 p, vec2 b, float r) {
  float e = 1.0;
  return normalize(vec2(
    sdRoundBox(p + vec2(e, 0.0), b, r) - sdRoundBox(p - vec2(e, 0.0), b, r),
    sdRoundBox(p + vec2(0.0, e), b, r) - sdRoundBox(p - vec2(0.0, e), b, r)
  ) + vec2(1e-5));
}

void main() {
  vec2 px = v_uv * u_res;
  vec4 fg = texture(u_tex, v_uv);

  // Adaptive stage base: ceramic light vs obsidian dark
  vec3 lightStage = vec3(0.968, 0.972, 0.980);
  vec3 darkStage = vec3(0.047, 0.055, 0.078);
  vec3 stageBase = mix(lightStage, darkStage, u_dark);
  vec2 p = px - u_center;
  float r = min(u_radius, min(u_half.x, u_half.y));
  float d = sdRoundBox(p, u_half, r);

  float shDist = sdRoundBox(p - vec2(0.0, -7.0), u_half + vec2(3.0), r);
  float shadow = smoothstep(26.0, -2.0, shDist) * 0.11 * (1.0 - u_dark);
  float darkHalo = smoothstep(38.0, -4.0, d) * (0.13 + u_morphEnergy * 0.12) * u_dark;
  vec3 col = mix(stageBase, vec3(0.07, 0.11, 0.18), shadow * step(0.0, d));
  col += vec3(0.28, 0.62, 0.96) * darkHalo * step(0.0, d);

  if (d < 2.0) {
    float mask = smoothstep(1.5, -1.2, d);
    vec2 grad = sdGrad(p, u_half, r);
    float edgeZone = smoothstep(24.0, 0.0, -d);
    float disp = (4.5 + u_morphEnergy * 11.0) * edgeZone / min(u_res.x, u_res.y);

    vec2 uvR = clamp(v_uv - grad * disp * 1.12, 0.001, 0.999);
    vec2 uvG = clamp(v_uv - grad * disp * 1.00, 0.001, 0.999);
    vec2 uvB = clamp(v_uv - grad * disp * 0.88, 0.001, 0.999);

    vec4 fgR = texture(u_tex, uvR);
    vec4 fgG = texture(u_tex, uvG);
    vec4 fgB = texture(u_tex, uvB);

    vec3 innerFill = mix(vec3(0.99, 0.995, 1.0), vec3(0.91, 0.96, 1.0), edgeZone * 0.35);
    vec3 dispersedFg = vec3(fgR.r, fgG.g, fgB.b);
    float fresnelA = pow(clamp(dot(grad, normalize(vec2(-0.6, 0.8))), 0.0, 1.0), 2.1);
    float fresnelB = pow(clamp(dot(grad, normalize(vec2(0.55, -0.83))), 0.0, 1.0), 2.5);
    float rim = smoothstep(4.5, 0.0, abs(d + 1.0));

    vec3 glass = mix(innerFill, dispersedFg, fgG.a);
    glass += vec3(0.32, 0.72, 1.0) * u_morphEnergy * edgeZone * 0.25;
    glass += vec3(1.0) * (fresnelA * 0.58 + fresnelB * 0.26) * edgeZone;
    glass = mix(glass, vec3(0.68, 0.82, 0.96), rim * 0.35);
    col = mix(col, glass, mask);
  } else {
    // Draw spread halo or outer graphic if any outside pill
    col = mix(col, fg.rgb, fg.a);
  }

  outColor = vec4(col, 1.0);
}`;

/**
 * 5. Liquid Glass Morphing Capsule Button (Ceramic white, Deploy -> Syncing 0..100% liquid wave -> Complete check + halo).
 */
export function mountLiquidMorphButton(host, initial = {}) {
  const phases = ["deploy", "syncing", "complete"];
  let phase = phases.includes(initial.phase) ? initial.phase : "deploy";
  let syncProgress = clamp01(initial.progress ?? 0);
  let morphT = 1;
  let fromW = 148;
  let toW = 148;
  let curW = 148;
  let checkProgress = phase === "complete" ? 1 : 0;
  let wavePhase = 0;

  let overlayCanvas = null;
  let overlayCtx = null;
  let webgl = null;
  let themeObserver = null;

  const isHostDark = () =>
    Boolean(host.closest?.("[data-ui-mode='dark'], .dark"));

  const targetWidthFor = (p) => (p === "syncing" ? 216 : p === "complete" ? 168 : 148);

  const transitionTo = (nextPhase) => {
    if (!phases.includes(nextPhase) || nextPhase === phase) return;
    phase = nextPhase;
    fromW = curW;
    toW = targetWidthFor(phase);
    morphT = ctrl.isReducedMotion() ? 1 : 0;
    const curOpts = ctrl.getState().options;
    if (phase === "syncing") syncProgress = curOpts.progress !== undefined ? clamp01(curOpts.progress) : 0;
    if (phase === "complete") checkProgress = ctrl.isReducedMotion() ? 1 : 0;
    host.dataset.phase = phase;
    curOpts.onPhaseChange?.(phase);
    ctrl.wake();
  };

  let ctrl;
  const onClick = () => {
    const nextIdx = (phases.indexOf(phase) + 1) % phases.length;
    transitionTo(phases[nextIdx]);
  };
  const onKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  };

  ctrl = createHostLoop(host, initial, {
    needsTick: () => morphT < 1 || phase === "syncing" || (phase === "complete" && checkProgress < 1),
    onInit(canvas) {
      host.dataset.optical = "liquid-morph-button";
      host.dataset.phase = phase;
      if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "0");
      host.setAttribute("role", "button");
      webgl = createStaticTexWebGL(canvas, MORPH_CAPSULE_FRAG);
      overlayCanvas = document.createElement("canvas");
      overlayCtx = overlayCanvas.getContext("2d");
      canvas.addEventListener("pointerdown", onClick);
      host.addEventListener("keydown", onKeyDown);
      if (typeof MutationObserver === "function") {
        const themeTarget = host.closest?.(".ui-theme") || document.documentElement;
        if (themeTarget) {
          themeObserver = new MutationObserver(() => ctrl.wake());
          themeObserver.observe(themeTarget, {
            attributes: true,
            attributeFilter: ["data-ui-mode", "class"],
          });
        }
      }
    },
    onResize(w, h, dpr) {
      if (overlayCanvas) {
        overlayCanvas.width = Math.round(w * dpr);
        overlayCanvas.height = Math.round(h * dpr);
      }
    },
    onUpdate(next, patch) {
      if (patch.phase && phases.includes(patch.phase)) transitionTo(patch.phase);
      if (typeof patch.progress === "number") syncProgress = clamp01(patch.progress);
    },
    onFrame({ width, height, dpr, dt, active, options, canvas, isReducedMotion }) {
      const reduced = isReducedMotion();
      if (morphT < 1) {
        morphT = Math.min(1, morphT + (dt || 0.016) * 1.9);
      }
      const easedW = springOvershoot(morphT);
      curW = fromW + (toW - fromW) * easedW;
      const morphEnergy = morphT < 1 ? Math.sin(morphT * Math.PI) : 0;

      if (phase === "syncing" && active && !options.paused) {
        wavePhase += (dt || 0.016) * 5.2;
        if (options.progress === undefined) {
          syncProgress += (dt || 0.016) * 0.48;
          if (syncProgress >= 1) {
            syncProgress = 1;
            transitionTo("complete");
          }
        }
      } else if (phase === "complete" && checkProgress < 1) {
        checkProgress = Math.min(1, checkProgress + (dt || 0.016) * 2.2);
      }

      const capH = 52;
      const capW = Math.min(width - 28, curW);
      const cx = width * 0.5;
      const cy = height * 0.5;

      // Paint foreground layer (wave fill, check mark, label, complete halo)
      if (overlayCtx && overlayCanvas) {
        const ctx = overlayCtx;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (phase === "syncing") {
          ctx.save();
          drawRoundedRectPath(ctx, cx - capW * 0.5, cy - capH * 0.5, capW, capH, capH * 0.5);
          ctx.clip();
          const fillW = capW * syncProgress;
          const waveX = cx - capW * 0.5 + fillW;
          ctx.beginPath();
          ctx.moveTo(cx - capW * 0.5, cy + capH * 0.5);
          ctx.lineTo(cx - capW * 0.5, cy - capH * 0.5);
          for (let y = -capH * 0.5; y <= capH * 0.5; y += 3) {
            const amp = reduced ? 0 : 4.5 * Math.sin(wavePhase + y * 0.16);
            ctx.lineTo(waveX + amp, cy + y);
          }
          ctx.lineTo(cx - capW * 0.5, cy + capH * 0.5);
          ctx.closePath();
          const grad = ctx.createLinearGradient(cx - capW * 0.5, cy, cx + capW * 0.5, cy);
          grad.addColorStop(0, opticalAlpha(OPTICAL_PALETTE.sky, 0.24));
          grad.addColorStop(1, opticalAlpha(OPTICAL_PALETTE.skyDeep, 0.42));
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.restore();
        }

        if (phase === "complete") {
          // Diffusion halo ring
          const ringScale = 1 + checkProgress * 0.24;
          const ringAlpha = Math.max(0, (1 - checkProgress) * 0.45);
          if (ringAlpha > 0.01) {
            drawRoundedRectPath(
              ctx,
              cx - capW * 0.5 * ringScale,
              cy - capH * 0.5 * ringScale,
              capW * ringScale,
              capH * ringScale,
              capH * 0.5 * ringScale,
            );
            ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.success, ringAlpha);
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }

        ctx.fillStyle = OPTICAL_PALETTE.ink;
        ctx.font = '600 14px "Geist", system-ui, sans-serif';
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";

        if (phase === "deploy") {
          ctx.fillText("Deploy  ↗", cx, cy + 0.5);
        } else if (phase === "syncing") {
          const pct = Math.round(syncProgress * 100);
          ctx.fillText(`Syncing · ${pct}%`, cx, cy + 0.5);
        } else {
          // Animated check stroke + Complete label
          ctx.save();
          ctx.strokeStyle = OPTICAL_PALETTE.success;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          const sx = cx - 44;
          const sy = cy;
          const p = clamp01(checkProgress * 1.4);
          ctx.beginPath();
          ctx.moveTo(sx - 6, sy);
          if (p <= 0.45) {
            const t = p / 0.45;
            ctx.lineTo(sx - 6 + 4.5 * t, sy + 4.5 * t);
          } else {
            const t = (p - 0.45) / 0.55;
            ctx.lineTo(sx - 1.5, sy + 4.5);
            ctx.lineTo(sx - 1.5 + 8.5 * t, sy + 4.5 - 9 * t);
          }
          ctx.stroke();
          ctx.restore();
          ctx.fillText("Complete", cx + 12, cy + 0.5);
        }
      }

      if (webgl && overlayCanvas) {
        const { gl, program, uniform } = webgl;
        gl.viewport(0, 0, width * dpr, height * dpr);
        gl.useProgram(program);
        webgl.uploadOnce(overlayCanvas);
        const dark = isHostDark();
        gl.uniform2f(uniform("u_res"), width * dpr, height * dpr);
        gl.uniform2f(uniform("u_center"), cx * dpr, (height - cy) * dpr);
        gl.uniform2f(uniform("u_half"), capW * 0.5 * dpr, capH * 0.5 * dpr);
        gl.uniform1f(uniform("u_radius"), capH * 0.5 * dpr);
        gl.uniform1f(uniform("u_morphEnergy"), morphEnergy);
        gl.uniform1f(uniform("u_dark"), dark ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (overlayCanvas) {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const dark = isHostDark();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = dark ? OPTICAL_PALETTE.morphDark : OPTICAL_PALETTE.morphLight;
        ctx.fillRect(0, 0, width, height);
        drawRoundedRectPath(ctx, cx - capW * 0.5, cy - capH * 0.5, capW, capH, capH * 0.5);
        ctx.fillStyle = OPTICAL_PALETTE.paper;
        ctx.fill();
        ctx.strokeStyle = dark ? opticalAlpha(OPTICAL_PALETTE.fog, 0.32) : opticalAlpha(OPTICAL_PALETTE.ink, 0.14);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(overlayCanvas, 0, 0);
      }
    },
    onDestroy() {
      ctrl.canvas.removeEventListener("pointerdown", onClick);
      host.removeEventListener("keydown", onKeyDown);
      themeObserver?.disconnect();
      themeObserver = null;
      webgl?.destroy();
      webgl = null;
    },
  });

  return {
    update: (next) => ctrl.update(next),
    trigger: onClick,
    destroy: () => ctrl.destroy(),
  };
}

/**
 * 6. 3D Gyro Optical Resonator (Pre-allocated Float32Array zero-GC loop + 3 tilted rings + equator ticks + comet tails + Z depth fog).
 */
export function mountGyroResonator(host, initial = {}) {
  const RING_COUNT = 3;
  const SEGMENTS = 72;
  const EQUATOR_TICKS = 48;

  // Pre-allocated zero-GC Float32Array buffers
  const unitCos = new Float32Array(SEGMENTS);
  const unitSin = new Float32Array(SEGMENTS);
  for (let i = 0; i < SEGMENTS; i++) {
    const a = (i / SEGMENTS) * Math.PI * 2;
    unitCos[i] = Math.cos(a);
    unitSin[i] = Math.sin(a);
  }
  const ringProjX = new Float32Array(SEGMENTS);
  const ringProjY = new Float32Array(SEGMENTS);
  const ringProjZ = new Float32Array(SEGMENTS);

  const eqCos = new Float32Array(EQUATOR_TICKS);
  const eqSin = new Float32Array(EQUATOR_TICKS);
  for (let i = 0; i < EQUATOR_TICKS; i++) {
    const a = (i / EQUATOR_TICKS) * Math.PI * 2;
    eqCos[i] = Math.cos(a);
    eqSin[i] = Math.sin(a);
  }

  let tiltX = 0.28;
  let tiltY = -0.22;
  let targetTiltX = 0.28;
  let targetTiltY = -0.22;
  let spin = 0;

  let ctrl;
  const onPointerEnter = () => {
    ctrl.refreshRect();
  };
  const onPointerMove = (event) => {
    const rect = ctrl.getRect();
    const nx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    targetTiltY = clamp(nx * 0.65, -0.75, 0.75, 0);
    targetTiltX = clamp(-ny * 0.55 + 0.2, -0.65, 0.75, 0.28);
    ctrl.scheduleWake();
  };
  const onPointerLeave = () => {
    targetTiltX = 0.28;
    targetTiltY = -0.22;
    ctrl.scheduleWake();
  };

  ctrl = createHostLoop(host, initial, {
    onInit(canvas) {
      host.dataset.optical = "gyro-resonator";
      canvas.addEventListener("pointerenter", onPointerEnter, { passive: true });
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
    },
    onFrame({ width, height, dpr, dt, active, options, canvas, isReducedMotion }) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const reduced = isReducedMotion();
      if (active && !options.paused && !reduced) {
        spin += (dt || 0.016) * 1.15;
      }
      const easeTilt = reduced ? 1 : 1 - Math.exp(-(dt || 0.016) * 8);
      tiltX += (targetTiltX - tiltX) * easeTilt;
      tiltY += (targetTiltY - tiltY) * easeTilt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = OPTICAL_PALETTE.void;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseRadius = Math.min(width, height) * 0.34;
      const focal = baseRadius * 3.1;

      const sinGX = Math.sin(tiltX);
      const cosGX = Math.cos(tiltX);
      const sinGY = Math.sin(tiltY);
      const cosGY = Math.cos(tiltY);

      // Core micro-glow orb
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius * 0.55);
      coreGrad.addColorStop(0, opticalAlpha(OPTICAL_PALETTE.paper, 0.92));
      coreGrad.addColorStop(0.18, opticalAlpha(OPTICAL_PALETTE.sky, 0.65));
      coreGrad.addColorStop(0.55, opticalAlpha(OPTICAL_PALETTE.sky, 0.14));
      coreGrad.addColorStop(1, opticalAlpha(OPTICAL_PALETTE.void, 0));
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Equator fine ticks (pre-allocated arrays)
      const eqR = baseRadius * 1.06;
      for (let i = 0; i < EQUATOR_TICKS; i++) {
        const x0 = eqCos[i] * eqR;
        const z0 = eqSin[i] * eqR;
        const x1 = x0 * 0.93;
        const z1 = z0 * 0.93;

        // Global view rotation
        const y0a = -z0 * sinGX;
        const z0a = z0 * cosGX;
        const x0b = x0 * cosGY + z0a * sinGY;
        const z0b = -x0 * sinGY + z0a * cosGY;

        const y1a = -z1 * sinGX;
        const z1a = z1 * cosGX;
        const x1b = x1 * cosGY + z1a * sinGY;
        const z1b = -x1 * sinGY + z1a * cosGY;

        const p0 = focal / (focal + z0b);
        const p1 = focal / (focal + z1b);
        const fog = clamp(0.18 + (1 - z0b / (eqR * 1.2)) * 0.35, 0.08, 0.65);

        ctx.beginPath();
        ctx.moveTo(cx + x0b * p0, cy + y0a * p0);
        ctx.lineTo(cx + x1b * p1, cy + y1a * p1);
        ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.fog, fog);
        ctx.lineWidth = i % 4 === 0 ? 1.3 : 0.85;
        ctx.stroke();
      }

      // Three staggered orbital rings with sky-blue comet tail pulses
      for (let r = 0; r < RING_COUNT; r++) {
        const radius = baseRadius * (0.72 + r * 0.16);
        const localAx = 0.65 * (r - 1) + spin * (0.45 + r * 0.22);
        const localAz = r * 1.047 + spin * (r === 1 ? -0.55 : 0.38);
        const sinAx = Math.sin(localAx);
        const cosAx = Math.cos(localAx);
        const sinAz = Math.sin(localAz);
        const cosAz = Math.cos(localAz);

        for (let i = 0; i < SEGMENTS; i++) {
          const lx = unitCos[i] * radius;
          const ly = unitSin[i] * radius;

          // Local Z rotation, then X rotation
          const rx = lx * cosAz - ly * sinAz;
          const ry = lx * sinAz + ly * cosAz;
          const ry2 = ry * cosAx;
          const rz2 = ry * sinAx;

          // Global view tilt (X then Y)
          const gy = ry2 * cosGX - rz2 * sinGX;
          const gz = ry2 * sinGX + rz2 * cosGX;
          const fx = rx * cosGY + gz * sinGY;
          const fz = -rx * sinGY + gz * cosGY;

          const scale = focal / (focal + fz);
          ringProjX[i] = cx + fx * scale;
          ringProjY[i] = cy + gy * scale;
          ringProjZ[i] = fz;
        }

        const cometIdx = Math.floor(((spin * (1.2 + r * 0.35)) % 1) * SEGMENTS);
        const tailLen = 14;

        for (let i = 0; i < SEGMENTS; i++) {
          const j = (i + 1) % SEGMENTS;
          const avgZ = (ringProjZ[i] + ringProjZ[j]) * 0.5;
          const depthFactor = clamp(0.2 + (1 - avgZ / (radius * 1.2)) * 0.55, 0.1, 0.95);
          const distAhead = (cometIdx - i + SEGMENTS) % SEGMENTS;
          const isTail = distAhead >= 0 && distAhead < tailLen;
          const tailIntensity = isTail ? 1 - distAhead / tailLen : 0;

          ctx.beginPath();
          ctx.moveTo(ringProjX[i], ringProjY[i]);
          ctx.lineTo(ringProjX[j], ringProjY[j]);
          if (isTail) {
            const a = clamp(depthFactor * (0.3 + 0.7 * tailIntensity), 0.15, 1);
            ctx.strokeStyle =
              tailIntensity > 0.75
                ? opticalAlpha(OPTICAL_PALETTE.skyPale, a)
                : opticalAlpha(OPTICAL_PALETTE.sky, a);
            ctx.lineWidth = 1.2 + tailIntensity * 2.0;
          } else {
            ctx.strokeStyle = opticalAlpha(OPTICAL_PALETTE.fog, depthFactor * 0.36);
            ctx.lineWidth = 1;
          }
          ctx.stroke();
        }
      }
    },
    onDestroy() {
      const c = ctrl.canvas;
      c.removeEventListener("pointerenter", onPointerEnter);
      c.removeEventListener("pointermove", onPointerMove);
      c.removeEventListener("pointerleave", onPointerLeave);
    },
  });

  return {
    update: (next) => ctrl.update(next),
    destroy: () => ctrl.destroy(),
  };
}

const LIQUID_LENS_CACHE = new Map();
const LIQUID_LENS_MAPS_CACHE = new Map();
const MAX_LIQUID_LENS_CACHE = 24;

// Normalized Snell's Law bevel profile (refractive index 1.5) over a squircle rim.
const SNELL_BEZEL_LUT = (() => {
  const samples = new Float32Array(256);
  let maxVal = 0;
  for (let i = 0; i < samples.length - 1; i++) {
    const t = Math.max(0.004, i / (samples.length - 1));
    const surface = Math.pow(Math.max(0, 1 - Math.pow(1 - t, 4)), 0.25);
    const incident = Math.atan(Math.pow(1 - t, 3) / Math.max(1e-6, Math.pow(surface, 3)));
    const refracted = Math.asin(Math.sin(incident) / 1.5);
    const raw = Math.tan(incident - refracted) * (0.6 + surface);
    samples[i] = raw;
    if (raw > maxVal) maxVal = raw;
  }
  samples[samples.length - 1] = 0;
  if (maxVal > 0) {
    for (let i = 0; i < samples.length - 1; i++) {
      samples[i] /= maxVal;
    }
    samples[0] = 1;
  }
  return samples;
})();

function sampleBevelLut(depth) {
  if (depth >= 1) return 0;
  if (depth <= 0) return SNELL_BEZEL_LUT[0];
  const at = depth * (SNELL_BEZEL_LUT.length - 1);
  const lo = Math.floor(at);
  const hi = Math.min(lo + 1, SNELL_BEZEL_LUT.length - 1);
  const a = SNELL_BEZEL_LUT[lo];
  return a + (SNELL_BEZEL_LUT[hi] - a) * (at - lo);
}

export function computeLiquidBevelProfile(depth, bend = 0.85) {
  const d = clamp(depth, 0, 1, 0);
  if (d >= 1) return 0;
  const strength = clamp(bend, 0, 1, 0.85);
  return sampleBevelLut(d) * strength;
}

function setLruEntry(cache, key, value) {
  if (cache.size >= MAX_LIQUID_LENS_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
}

function getRoundedRectSdf(px, py, w, h, radius) {
  const qx = Math.abs(px) - w / 2 + radius;
  const qy = Math.abs(py) - h / 2 + radius;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const len = Math.hypot(ox, oy);
  const distance = len + Math.min(Math.max(qx, qy), 0) - radius;
  const nx = (len ? ox / len : qx > qy ? 1 : 0) * Math.sign(px);
  const ny = (len ? oy / len : qx > qy ? 0 : 1) * Math.sign(py);
  return { distance, nx, ny };
}

function fillRgbaBuffer(data, r, g, b, a) {
  if (!data || data.length < 4) return;
  data[0] = r;
  data[1] = g;
  data[2] = b;
  data[3] = a;
  if (data.buffer && (data.byteOffset & 3) === 0) {
    const u32 = new Uint32Array(data.buffer, data.byteOffset, data.byteLength >>> 2);
    u32.fill(u32[0]);
  } else {
    for (let i = 4; i < data.length; i += 4) {
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = a;
    }
  }
}

export function buildLiquidLensDataUrl(options = {}) {
  const width = Number(options.width);
  const height = Number(options.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return "";
  }
  const maxRes = clamp(Number(options.maxResolution), 32, 1024, 400);
  const bend = clamp(Number(options.bend), 0, 1, 0.9);
  const ratio = Math.min(1, 640 / width, maxRes / height);
  const w = Math.max(2, Math.round(width * ratio));
  const h = Math.max(2, Math.round(height * ratio));
  const radiusRaw = clamp(Number(options.radius), 0, Math.min(width, height) / 2, 0);
  const radius = radiusRaw * ratio;
  const cacheKey = `${w}x${h}r${Math.round(radius * 2)}b${Math.round(bend * 100)}`;

  if (LIQUID_LENS_CACHE.has(cacheKey)) {
    const hit = LIQUID_LENS_CACHE.get(cacheKey);
    LIQUID_LENS_CACHE.delete(cacheKey);
    LIQUID_LENS_CACHE.set(cacheKey, hit);
    return hit;
  }

  const canvas =
    typeof options.createCanvas === "function"
      ? options.createCanvas(w, h)
      : typeof document !== "undefined"
        ? document.createElement("canvas")
        : null;
  if (!canvas) return "";
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return "";

  const rim = Math.max(2, Math.min(Math.min(w, h) * 0.28, 24 * ratio));
  const pixels = ctx.createImageData(w, h);
  const pData = pixels.data;
  fillRgbaBuffer(pData, 128, 128, 128, 255);
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - halfH;
    const qy = Math.abs(py) - halfH + radius;
    const signY = py < 0 ? -1 : py > 0 ? 1 : 0;
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - halfW;
      const qx = Math.abs(px) - halfW + radius;
      if (qx <= 0 && qy <= 0 && (qx > qy ? qx : qy) - radius <= -rim) continue;
      const ox = qx > 0 ? qx : 0;
      const oy = qy > 0 ? qy : 0;
      const len = ox === 0 && oy === 0 ? 0 : Math.hypot(ox, oy);
      const distance = len + (qx > qy ? (qx < 0 ? qx : 0) : (qy < 0 ? qy : 0)) - radius;
      if (distance > 0 || distance <= -rim) continue;
      const signX = px < 0 ? -1 : px > 0 ? 1 : 0;
      const nx = (len ? ox / len : qx > qy ? 1 : 0) * signX;
      const ny = (len ? oy / len : qx > qy ? 0 : 1) * signY;
      const strength = computeLiquidBevelProfile(-distance / rim, bend);
      const idx = (y * w + x) * 4;
      pData[idx] = Math.round(128 - 127 * nx * strength);
      pData[idx + 1] = Math.round(128 - 127 * ny * strength);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const dataUrl = canvas.toDataURL();
  setLruEntry(LIQUID_LENS_CACHE, cacheKey, dataUrl);
  return dataUrl;
}

export function buildLiquidLensMaps(options = {}) {
  const width = Number(options.width);
  const height = Number(options.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  const dpr = typeof window !== "undefined" && Number.isFinite(window.devicePixelRatio) ? window.devicePixelRatio : 1;
  const targetDensity = clamp(Number(options.density), 1, 3, Math.min(dpr, 2));
  const maxDim = clamp(Number(options.maxResolution), 64, 1024, 512);
  const bend = clamp(Number(options.bend), 0.05, 1.5, 0.9);
  const depth = clamp(Number(options.depth), 0.1, 1, 0.45);
  const zoom = clamp(Number(options.zoom), 1, 1.5, 1);
  const dark = Boolean(options.dark);
  const ratio = Math.min(targetDensity, maxDim / width, maxDim / height);
  const w = Math.max(2, Math.round(width * ratio));
  const h = Math.max(2, Math.round(height * ratio));
  const radiusRaw = clamp(Number(options.radius), 0, Math.min(width, height) / 2, 0);
  const radius = radiusRaw * ratio;
  const cacheKey = `${w}x${h}r${Math.round(radius * 2)}b${Math.round(bend * 100)}dp${Math.round(depth * 100)}z${Math.round(zoom * 100)}d${dark ? 1 : 0}`;

  if (LIQUID_LENS_MAPS_CACHE.has(cacheKey)) {
    const hit = LIQUID_LENS_MAPS_CACHE.get(cacheKey);
    LIQUID_LENS_MAPS_CACHE.delete(cacheKey);
    LIQUID_LENS_MAPS_CACHE.set(cacheKey, hit);
    return hit;
  }

  const canvas =
    typeof options.createCanvas === "function"
      ? options.createCanvas(w, h)
      : typeof document !== "undefined"
        ? document.createElement("canvas")
        : null;
  if (!canvas) return null;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return null;

  const depthPx = Math.max(4, Math.min(Math.min(width, height) * (0.1 + depth * 0.44), 48));
  const baseReach = Math.round(depthPx * (0.65 + bend * 0.9) * 10) / 10;
  const zoomAmount = Math.max(0, zoom - 1);
  const hasZoom = zoomAmount > 0.001;
  const zoomReach = hasZoom ? Math.min(Math.max(width, height) * 0.28 * zoomAmount + baseReach * 0.35, 72) : 0;
  const reach = Math.round(Math.max(baseReach, zoomReach) * 10) / 10;
  const bevelScale = reach > 0 ? baseReach / reach : 1;
  const profileBend = clamp(bend / 1.5, 0.05, 1, 0.6);
  const rim = Math.max(2, depthPx * ratio);
  const rimWidth = 1.65 * ratio;
  const edgeWidth = 0.65 * ratio;
  const shine = dark ? 0.44 : 0.74;
  const edgeColor = dark ? [255, 255, 255, 0.16] : [15, 23, 42, 0.12];

  const acrossImg = ctx.createImageData(w, h);
  const downImg = ctx.createImageData(w, h);
  const xyImg = ctx.createImageData(w, h);
  const rimImg = ctx.createImageData(w, h);
  const aData = acrossImg.data;
  const dData = downImg.data;
  const xyData = xyImg.data;
  const rData = rimImg.data;
  fillRgbaBuffer(aData, 128, 128, 128, 255);
  fillRgbaBuffer(dData, 128, 128, 128, 255);
  fillRgbaBuffer(xyData, 128, 128, 128, 255);

  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const invRatio = 1 / ratio;
  const zoomFadeDenom = Math.max(2, rim * 0.55);
  const magFactor = hasZoom ? zoomAmount / zoom : 0;
  const minSideCss = Math.min(width, height);
  const maxMagDispCss = hasZoom ? clamp(minSideCss * 0.24 * magFactor * 4.2, 4, 24) : 0;
  const invReachCss = reach > 0 ? 1 / reach : 0;
  const maxActiveInward = Math.max(rim, rimWidth * 1.6);

  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - halfH;
    const qy = Math.abs(py) - halfH + radius;
    const signY = py < 0 ? -1 : py > 0 ? 1 : 0;
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - halfW;
      const qx = Math.abs(px) - halfW + radius;
      if (!hasZoom && qx <= 0 && qy <= 0 && (qx > qy ? qx : qy) - radius < -maxActiveInward) {
        continue;
      }
      const ox = qx > 0 ? qx : 0;
      const oy = qy > 0 ? qy : 0;
      const len = ox === 0 && oy === 0 ? 0 : Math.hypot(ox, oy);
      const distance = len + (qx > qy ? (qx < 0 ? qx : 0) : (qy < 0 ? qy : 0)) - radius;
      if (distance > 0.5) continue;

      const signX = px < 0 ? -1 : px > 0 ? 1 : 0;
      const nx = (len ? ox / len : qx > qy ? 1 : 0) * signX;
      const ny = (len ? oy / len : qx > qy ? 0 : 1) * signY;
      let dx = 0;
      let dy = 0;
      if (distance <= 0 && distance > -rim) {
        const strength = computeLiquidBevelProfile(-distance / rim, profileBend);
        dx = nx * strength * bevelScale;
        dy = ny * strength * bevelScale;
      }
      if (hasZoom && distance < 0 && maxMagDispCss > 0 && invReachCss > 0) {
        // Isotropic pixel-space convex optical magnification with soft tanh clamping
        // (prevents vertical/horizontal aspect-ratio stretching on wide bars & tall rails).
        const interiorFade = clamp(-distance / zoomFadeDenom, 0, 1, 0);
        const rawX = px * invRatio * magFactor;
        const rawY = py * invRatio * magFactor;
        const magX = maxMagDispCss * Math.tanh(rawX / maxMagDispCss) * interiorFade * invReachCss;
        const magY = maxMagDispCss * Math.tanh(rawY / maxMagDispCss) * interiorFade * invReachCss;
        dx = clamp(dx + magX, -1, 1, 0);
        dy = clamp(dy + magY, -1, 1, 0);
      }

      const idx = (y * w + x) * 4;
      if (dx !== 0) {
        const gx = Math.round(128 - 127 * dx);
        aData[idx] = aData[idx + 1] = aData[idx + 2] = gx;
        xyData[idx] = gx;
      }
      if (dy !== 0) {
        const gy = Math.round(128 - 127 * dy);
        dData[idx] = dData[idx + 1] = dData[idx + 2] = gy;
        xyData[idx + 1] = gy;
      }

      const depthIn = -distance;
      if (depthIn >= -0.5 && depthIn <= rimWidth * 1.6) {
        const facing = Math.abs(nx + ny);
        const along = Math.max(0, depthIn) / (rimWidth * Math.sqrt(Math.max(1, facing)));
        const cover = clamp(depthIn + 0.5, 0, 1, 0);
        const lightAlpha =
          along < 1 ? shine * Math.pow(Math.min(1, facing), 1.5) * (1 - Math.pow(along, 1.5)) * cover : 0;
        const lined = clamp(Math.min(edgeWidth, depthIn + 0.5) - Math.max(0, depthIn - 0.5), 0, 1, 0);
        const lineAlpha = edgeColor[3] * lined * (1 - lightAlpha);
        const totalAlpha = lightAlpha + lineAlpha;
        if (totalAlpha > 0) {
          rData[idx] = Math.round((255 * lightAlpha + edgeColor[0] * lineAlpha) / totalAlpha);
          rData[idx + 1] = Math.round((255 * lightAlpha + edgeColor[1] * lineAlpha) / totalAlpha);
          rData[idx + 2] = Math.round((255 * lightAlpha + edgeColor[2] * lineAlpha) / totalAlpha);
          rData[idx + 3] = Math.round(255 * Math.min(1, totalAlpha));
        }
      }
    }
  }

  ctx.putImageData(acrossImg, 0, 0);
  const acrossUrl = canvas.toDataURL();
  ctx.putImageData(downImg, 0, 0);
  const downUrl = canvas.toDataURL();
  ctx.putImageData(xyImg, 0, 0);
  const xyUrl = canvas.toDataURL();
  ctx.putImageData(rimImg, 0, 0);
  const rimUrl = canvas.toDataURL();

  const result = { acrossUrl, downUrl, xyUrl, rimUrl, reach, depth: depthPx };
  setLruEntry(LIQUID_LENS_MAPS_CACHE, cacheKey, result);
  return result;
}
