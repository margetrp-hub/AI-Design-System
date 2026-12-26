import { observeActivity, clampNumber as clamp } from "./index.js";

// Token exception: artistic effect default tint (the shader parses hex, so
// it cannot be var(--ui-*)) and the progressive-blur mask ink (mask alpha
// only; the hue never renders). Named once instead of repeated literals.
export const DITHER_DEFAULT_COLOR = "#60a5fa";
const DITHER_DEFAULT_RGB = Object.freeze([0x60 / 255, 0xa5 / 255, 0xfa / 255]);
const PROGRESSIVE_BLUR_MASK_INK = "black";

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function bayerThreshold4x4(x, y) {
  const ix = ((Math.trunc(x) % 4) + 4) % 4;
  const iy = ((Math.trunc(y) % 4) + 4) % 4;
  return (BAYER_4X4[iy][ix] + 0.5) / 16;
}

export function bayerThreshold8x8(x, y) {
  const ix = ((Math.trunc(x) % 8) + 8) % 8;
  const iy = ((Math.trunc(y) % 8) + 8) % 8;
  const qx = ix >> 2;
  const qy = iy >> 2;
  const base = BAYER_4X4[iy & 3][ix & 3];
  const sub = BAYER_4X4[qy * 2][qx * 2];
  return (base * 4 + sub + 0.5) / 64;
}

function parseHexRgb(hex, fallback = DITHER_DEFAULT_RGB) {
  if (typeof hex !== "string") return fallback;
  const clean = hex.trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16) / 255,
      parseInt(clean[1] + clean[1], 16) / 255,
      parseInt(clean[2] + clean[2], 16) / 255,
    ];
  }
  if (/^[\da-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
    ];
  }
  return fallback;
}

const DITHER_VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const DITHER_FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform vec2 u_res;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_intensity;
uniform float u_mode;
uniform vec3 u_color;
out vec4 outColor;

float bayer4(ivec2 p) {
  int x = p.x & 3;
  int y = p.y & 3;
  int idx = y * 4 + x;
  int m[16] = int[16](
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  );
  return float(m[idx]);
}

float bayer8(ivec2 p) {
  ivec2 lo = ivec2(p.x & 3, p.y & 3);
  ivec2 hi = ivec2((p.x >> 2) & 1, (p.y >> 2) & 1);
  float sub = bayer4(hi * 2);
  return (bayer4(lo) * 4.0 + sub + 0.5) / 64.0;
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 uv = v_uv;
  vec2 delta = (uv - u_pointer) * aspect;
  float spot = exp(-dot(delta, delta) * 4.6);

  float waveA = sin(uv.x * 5.2 + u_time * 0.85) * cos(uv.y * 4.1 - u_time * 0.62);
  float waveB = sin((uv.x + uv.y) * 3.4 - u_time * 0.48);
  float field = clamp((0.36 + 0.24 * waveA + 0.14 * waveB + 0.52 * spot) * u_intensity, 0.0, 1.25);

  float lit = 0.0;
  if (u_mode < 0.5) {
    ivec2 cell = ivec2(floor(gl_FragCoord.xy / 3.0));
    float threshold = bayer8(cell);
    float band = floor(field * 4.0) / 4.0;
    float frac = fract(field * 4.0);
    lit = clamp(band + step(threshold, frac) * 0.25, 0.0, 1.0);
  } else {
    float pitch = 7.5;
    float ang = 0.314159;
    mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
    vec2 grid = (rot * gl_FragCoord.xy) / pitch;
    vec2 local = fract(grid) - 0.5;
    float dist = length(local);
    float radius = sqrt(clamp(field, 0.0, 1.0)) * 0.54;
    lit = 1.0 - smoothstep(radius - 0.07, radius + 0.07, dist);
  }

  vec3 base = u_color * 0.10;
  vec3 hi = mix(u_color, vec3(0.94, 0.97, 1.0), 0.28);
  vec3 col = mix(base, hi, lit);
  float alpha = clamp(0.14 + lit * 0.78, 0.0, 1.0);
  outColor = vec4(col, alpha);
}
`;

export function mountDitherCanvas(host, initial = {}) {
  let options = {
    mode: "bayer",
    color: DITHER_DEFAULT_COLOR,
    intensity: 1,
    paused: false,
    ...initial,
  };

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  let disposed = false;
  let active = true;
  let frame = 0;
  let auxRaf = 0;
  let lastStamp = 0;
  let elapsed = 0;
  let width = 320;
  let height = 180;
  let dpr = 1;
  let hasRendered = false;
  let hostRect = { left: 0, top: 0, width: 320, height: 180 };

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, moving: false };

  let gl = null;
  let program = null;
  let buffer = null;
  let uniforms = null;
  const shaders = [];
  let ctx2d = null;

  const compileShader = (context, type, source) => {
    const shader = context.createShader(type);
    if (!shader) return null;
    context.shaderSource(shader, source);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      context.deleteShader(shader);
      return null;
    }
    shaders.push(shader);
    return shader;
  };

  const initPipeline = () => {
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
    } catch {
      gl = null;
    }
    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, DITHER_VERT);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, DITHER_FRAG);
      const prog = vs && fs ? gl.createProgram() : null;
      if (prog && vs && fs) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          program = prog;
          buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
          );
          const posLoc = gl.getAttribLocation(program, "a_pos");
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
          uniforms = {
            res: gl.getUniformLocation(program, "u_res"),
            pointer: gl.getUniformLocation(program, "u_pointer"),
            time: gl.getUniformLocation(program, "u_time"),
            intensity: gl.getUniformLocation(program, "u_intensity"),
            mode: gl.getUniformLocation(program, "u_mode"),
            color: gl.getUniformLocation(program, "u_color"),
          };
          host.dataset.renderer = "webgl2";
          return;
        }
        gl.deleteProgram(prog);
      }
      shaders.splice(0).forEach((s) => gl.deleteShader(s));
      gl = null;
    }

    ctx2d = canvas.getContext("2d");
    host.dataset.renderer = ctx2d ? "canvas2d" : "static";
  };

  const syncHostVars = () => {
    const mode = options.mode === "halftone" ? "halftone" : "bayer";
    host.dataset.mode = mode;
    host.style.setProperty(
      "--ui-dither-color",
      typeof options.color === "string" && options.color.trim()
        ? options.color.trim()
        : DITHER_DEFAULT_COLOR,
    );
  };

  const refreshRect = () => {
    const rect = host.getBoundingClientRect();
    hostRect = {
      left: Number(rect.left) || 0,
      top: Number(rect.top) || 0,
      width: Number(rect.width) || 320,
      height: Number(rect.height) || 180,
    };
    return hostRect;
  };

  const measure = () => {
    const rect = refreshRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round((rect.width || 320) * dpr));
    height = Math.max(1, Math.round((rect.height || 180) * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl?.viewport(0, 0, width, height);
  };

  const renderFrame = () => {
    if (disposed) return;
    const rgb = parseHexRgb(options.color);
    const intensity = clamp(options.intensity, 0, 2, 1);
    const isHalftone = options.mode === "halftone";

    if (gl && program && uniforms) {
      gl.useProgram(program);
      gl.uniform2f(uniforms.res, width, height);
      gl.uniform2f(uniforms.pointer, pointer.x, 1 - pointer.y);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform1f(uniforms.intensity, intensity);
      gl.uniform1f(uniforms.mode, isHalftone ? 1 : 0);
      gl.uniform3f(uniforms.color, rgb[0], rgb[1], rgb[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return;
    }

    if (ctx2d) {
      ctx2d.clearRect(0, 0, width, height);
      const cell = Math.max(4, Math.round(6 * dpr));
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const r255 = Math.round(rgb[0] * 255);
      const g255 = Math.round(rgb[1] * 255);
      const b255 = Math.round(rgb[2] * 255);
      ctx2d.fillStyle = `rgb(${r255}, ${g255}, ${b255})`;
      const aspect = width / Math.max(height, 1);

      for (let gy = 0; gy < rows; gy++) {
        const v = (gy + 0.5) / rows;
        for (let gx = 0; gx < cols; gx++) {
          const u = (gx + 0.5) / cols;
          const dx = (u - pointer.x) * aspect;
          const dy = v - pointer.y;
          const spot = Math.exp(-(dx * dx + dy * dy) * 4.6);
          const wave =
            Math.sin(u * 5.2 + elapsed * 0.85) *
            Math.cos(v * 4.1 - elapsed * 0.62);
          const field = clamp(
            (0.34 + 0.24 * wave + 0.5 * spot) * intensity,
            0,
            1,
            0.4,
          );
          if (isHalftone) {
            const rad = Math.sqrt(field) * cell * 0.48;
            if (rad > 0.6) {
              ctx2d.beginPath();
              ctx2d.arc(
                (gx + 0.5) * cell,
                (gy + 0.5) * cell,
                rad,
                0,
                Math.PI * 2,
              );
              ctx2d.fill();
            }
          } else if (field > bayerThreshold8x8(gx, gy)) {
            ctx2d.fillRect(gx * cell, gy * cell, cell - 1, cell - 1);
          }
        }
      }
    }
    hasRendered = true;
  };

  const stop = () => {
    if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (auxRaf) {
      cancelAnimationFrame(auxRaf);
      auxRaf = 0;
    }
    lastStamp = 0;
  };

  const shouldAnimate = () => active && !options.paused && host.isConnected;

  const tick = (stamp) => {
    frame = 0;
    if (disposed || !host.isConnected) return;
    const dt = lastStamp ? Math.min(stamp - lastStamp, 50) * 0.001 : 0;
    lastStamp = stamp;
    elapsed += dt;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 8 || 0.16);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 8 || 0.16);
    renderFrame();
    if (shouldAnimate()) {
      frame = requestAnimationFrame(tick);
    }
  };

  const sync = (forceRender = false) => {
    stop();
    if (disposed) return;
    const running = shouldAnimate();
    const nextPaused = String(!running);
    if (host.dataset.paused !== nextPaused) {
      host.dataset.paused = nextPaused;
    }
    if (running) {
      renderFrame();
      frame = requestAnimationFrame(tick);
    } else if (!hasRendered || forceRender) {
      renderFrame();
    }
  };

  const scheduleStaticRender = (needsRemeasure = false) => {
    if (disposed || frame) return;
    if (auxRaf) return;
    auxRaf = requestAnimationFrame(() => {
      auxRaf = 0;
      if (disposed) return;
      if (needsRemeasure) measure();
      renderFrame();
    });
  };

  const onPointerEnter = () => {
    if (!disposed) refreshRect();
  };

  const onPointerMove = (event) => {
    if (disposed || event.pointerType === "touch") return;
    if (hostRect.width <= 0 || hostRect.height <= 0) refreshRect();
    if (hostRect.width <= 0 || hostRect.height <= 0) return;
    pointer.tx = clamp((event.clientX - hostRect.left) / hostRect.width, 0, 1, 0.5);
    pointer.ty = clamp((event.clientY - hostRect.top) / hostRect.height, 0, 1, 0.5);
    if (!shouldAnimate() && !options.paused && active) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      scheduleStaticRender(false);
    }
  };

  const onPointerLeave = () => {
    pointer.tx = 0.5;
    pointer.ty = 0.5;
    if (!shouldAnimate() && !options.paused && active) {
      pointer.x = 0.5;
      pointer.y = 0.5;
      scheduleStaticRender(false);
    }
  };

  initPipeline();
  syncHostVars();
  measure();

  const pointerTarget = options.pointerTarget || host;
  pointerTarget.addEventListener("pointerenter", onPointerEnter, { passive: true });
  pointerTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  pointerTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });

  const ro =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          if (shouldAnimate()) {
            measure();
          } else {
            scheduleStaticRender(true);
          }
        })
      : null;
  ro?.observe(host);

  const stopActivity = observeActivity(host, (visible) => {
    active = visible;
    sync();
  });

  return {
    update(next = {}) {
      options = { ...options, ...next };
      syncHostVars();
      sync(true);
    },
    destroy() {
      disposed = true;
      stop();
      stopActivity();
      ro?.disconnect();
      pointerTarget.removeEventListener("pointerenter", onPointerEnter);
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      if (gl) {
        shaders.splice(0).forEach((s) => gl.deleteShader(s));
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension?.("WEBGL_lose_context")?.loseContext?.();
        gl = null;
      }
      canvas.remove();
    },
  };
}

export function computeProgressiveBlurLayers(
  blurPx = 18,
  steps = 5,
  direction = "bottom",
) {
  const maxBlur = clamp(blurPx, 2, 64, 18);
  const count = Math.round(clamp(steps, 4, 6, 5));
  const toDir = direction === "top" ? "to top" : "to bottom";
  const layers = [];

  for (let i = 0; i < count; i++) {
    const radius = Number((maxBlur * Math.pow(2, i + 1 - count)).toFixed(2));
    const start = Math.round((i / count) * 100);
    const peak = Math.min(100, Math.round(((i + 1.15) / count) * 100));
    const end = Math.min(100, Math.round(((i + 2.2) / count) * 100));
    const mask =
      i === count - 1
        ? `linear-gradient(${toDir}, transparent ${start}%, ${PROGRESSIVE_BLUR_MASK_INK} ${peak}%, ${PROGRESSIVE_BLUR_MASK_INK} 100%)`
        : `linear-gradient(${toDir}, transparent ${start}%, ${PROGRESSIVE_BLUR_MASK_INK} ${peak}%, ${PROGRESSIVE_BLUR_MASK_INK} ${end}%)`;
    layers.push({
      index: i,
      blurPx: radius,
      maskImage: mask,
    });
  }
  return layers;
}

export function splitSlotCharacters(
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  format = undefined,
  locale = undefined,
) {
  const safeVal = Number.isFinite(value) ? value : 0;

  if (format && typeof format === "object" && typeof Intl !== "undefined" && typeof Intl.NumberFormat === "function") {
    const nf = new Intl.NumberFormat(locale || "en-US", format);
    const parts = nf.formatToParts(safeVal);
    const core = parts.map((p) => p.value).join("");
    const formatted = `${prefix}${core}${suffix}`;
    const tokens = [];
    if (prefix) {
      tokens.push({ key: "prefix", kind: "prefix", char: prefix, digit: null });
    }
    const intDigits = parts
      .filter((p) => p.type === "integer")
      .map((p) => p.value)
      .join("");
    let digitsRemaining = intDigits.length;
    let sepIdx = 0;
    let fracIdx = 0;
    let affixIdx = 0;
    for (const part of parts) {
      if (part.type === "integer") {
        for (const ch of part.value) {
          if (ch >= "0" && ch <= "9") {
            digitsRemaining -= 1;
            tokens.push({ key: `int-${digitsRemaining}`, kind: "digit", char: ch, digit: ch.charCodeAt(0) - 48 });
          } else {
            tokens.push({ key: `sep-${sepIdx++}`, kind: "sep", char: ch, digit: null });
          }
        }
      } else if (part.type === "fraction") {
        for (const ch of part.value) {
          if (ch >= "0" && ch <= "9") {
            tokens.push({ key: `frac-${fracIdx++}`, kind: "digit", char: ch, digit: ch.charCodeAt(0) - 48 });
          } else {
            tokens.push({ key: `sep-${sepIdx++}`, kind: "sep", char: ch, digit: null });
          }
        }
      } else if (part.type === "minusSign" || part.type === "plusSign") {
        tokens.push({ key: `sign-${part.type}`, kind: "sign", char: part.value, digit: null });
      } else if (part.type === "group" || part.type === "decimal") {
        tokens.push({ key: `sep-${sepIdx++}`, kind: "sep", char: part.value, digit: null });
      } else {
        const isLeading = tokens.every((t) => t.kind !== "digit");
        tokens.push({
          key: `intl-${affixIdx++}`,
          kind: isLeading ? "prefix" : "suffix",
          char: part.value,
          digit: null,
        });
      }
    }
    if (suffix) {
      tokens.push({ key: "suffix", kind: "suffix", char: suffix, digit: null });
    }
    return { formatted, tokens };
  }

  const dec = Math.round(clamp(decimals, 0, 6, 0));
  const negative = safeVal < 0 && Number(Math.abs(safeVal).toFixed(dec)) > 0;
  const fixed = Math.abs(safeVal).toFixed(dec);
  const [intRaw, fracRaw = ""] = fixed.split(".");
  const intWithCommas = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const core = dec > 0 ? `${intWithCommas}.${fracRaw}` : intWithCommas;
  const formatted = `${prefix}${negative ? "-" : ""}${core}${suffix}`;

  const tokens = [];
  if (prefix) {
    tokens.push({ key: "prefix", kind: "prefix", char: prefix, digit: null });
  }
  if (negative) {
    tokens.push({ key: "sign", kind: "sign", char: "-", digit: null });
  }

  let digitsRemaining = intRaw.length;
  let commaIdx = 0;
  for (const ch of intWithCommas) {
    if (ch >= "0" && ch <= "9") {
      digitsRemaining -= 1;
      tokens.push({
        key: `int-${digitsRemaining}`,
        kind: "digit",
        char: ch,
        digit: ch.charCodeAt(0) - 48,
      });
    } else {
      tokens.push({
        key: `sep-${commaIdx++}`,
        kind: "sep",
        char: ch,
        digit: null,
      });
    }
  }

  if (dec > 0) {
    tokens.push({ key: "dot", kind: "sep", char: ".", digit: null });
    for (let i = 0; i < fracRaw.length; i++) {
      const ch = fracRaw[i];
      tokens.push({
        key: `frac-${i}`,
        kind: "digit",
        char: ch,
        digit: ch.charCodeAt(0) - 48,
      });
    }
  }

  if (suffix) {
    tokens.push({ key: "suffix", kind: "suffix", char: suffix, digit: null });
  }

  return { formatted, tokens };
}

export function clampDialValue(value, min = 0, max = 100, step = 1) {
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) && max > lo ? max : lo + 100;
  const st = Number.isFinite(step) && step > 0 ? step : 1;
  const raw = clamp(value, lo, hi, lo);
  const steps = Math.round((raw - lo) / st);
  const decimals = (String(st).split(".")[1] || "").length;
  const snapped = Number((lo + steps * st).toFixed(Math.min(6, decimals)));
  return Math.min(hi, Math.max(lo, snapped));
}

export function valueToDialAngle(value, min = 0, max = 100) {
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) && max > lo ? max : lo + 100;
  const ratio = clamp((value - lo) / (hi - lo), 0, 1, 0);
  return -135 + ratio * 270;
}

export function dialAngleToValue(angleDeg, min = 0, max = 100, step = 1) {
  const clampedAngle = clamp(angleDeg, -135, 135, 0);
  const ratio = (clampedAngle + 135) / 270;
  const lo = Number.isFinite(min) ? min : 0;
  const hi = Number.isFinite(max) && max > lo ? max : lo + 100;
  return clampDialValue(lo + ratio * (hi - lo), lo, hi, step);
}

export const DIAL_ARC_CIRCUMFERENCE = 2 * Math.PI * 43;
export const DIAL_ARC_TOTAL = DIAL_ARC_CIRCUMFERENCE * 0.75;

export const DIAL_TICKS = Object.freeze(
  Array.from({ length: 29 }, (_, idx) => {
    const deg = -135 + (idx / 28) * 270;
    const rad = ((deg - 90) * Math.PI) / 180;
    const major = idx % 7 === 0;
    const rInner = major ? 49 : 52;
    const rOuter = 58;
    return Object.freeze({
      idx,
      deg,
      major,
      x1: Number((66 + Math.cos(rad) * rInner).toFixed(2)),
      y1: Number((66 + Math.sin(rad) * rInner).toFixed(2)),
      x2: Number((66 + Math.cos(rad) * rOuter).toFixed(2)),
      y2: Number((66 + Math.sin(rad) * rOuter).toFixed(2)),
    });
  }),
);

export function pointerDeltaToDialValue(
  dx,
  dy,
  currentAngle,
  min = 0,
  max = 100,
  step = 1,
) {
  if (Math.hypot(dx, dy) < 6) return null;
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (Math.abs(deg) > 155) {
    return clampDialValue(currentAngle >= 0 ? max : min, min, max, step);
  }
  return dialAngleToValue(deg, min, max, step);
}

export function formatDialReadout(value, step = 1, unit = "") {
  const decimals = Math.min(4, (String(step).split(".")[1] || "").length);
  return `${Number(value).toFixed(decimals)}${unit}`;
}

export function computeElasticStretch(clientX, left, right, maxStretch = 10) {
  let over = 0;
  if (clientX < left) {
    over = -Math.min(maxStretch, (left - clientX) * 0.25);
  } else if (clientX > right) {
    over = Math.min(maxStretch, (clientX - right) * 0.25);
  }
  return Math.round(over * 10) / 10;
}

export function tokenizeTagline(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return [];
  const cjkRegex = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;
  const chunks = raw.split(/(\s+)/);
  const words = [];

  for (const chunk of chunks) {
    if (!chunk || /^\s+$/.test(chunk)) continue;
    if (cjkRegex.test(chunk) && chunk.length > 2) {
      for (let i = 0; i < chunk.length; i += 2) {
        words.push({
          text: chunk.slice(i, i + 2),
          spaceAfter: i + 2 >= chunk.length ? false : false,
        });
      }
      if (words.length > 0) {
        words[words.length - 1].spaceAfter = true;
      }
    } else {
      words.push({
        text: chunk,
        spaceAfter: !cjkRegex.test(chunk),
      });
    }
  }
  if (words.length > 0) {
    words[words.length - 1].spaceAfter = false;
  }
  return words;
}

export function computeWordRevealOpacities(
  wordCount,
  progress,
  reducedMotion = false,
) {
  const count = Math.max(0, Math.trunc(wordCount));
  if (count === 0) return [];
  if (reducedMotion) return Array.from({ length: count }, () => 1);

  const p = clamp(progress, 0, 1, 0);
  if (p >= 1) return Array.from({ length: count }, () => 1);
  if (p <= 0) return Array.from({ length: count }, () => 0.28);

  const span = 1 / (count + 1.4);
  const windowWidth = span * 2.4;
  return Array.from({ length: count }, (_, i) => {
    const start = i * span;
    const t = clamp((p - start) / windowWidth, 0, 1, 0);
    const smooth = t * t * (3 - 2 * t);
    return Number((0.28 + 0.72 * smooth).toFixed(3));
  });
}

export function observeTaglineProgress(host, onProgress) {
  if (typeof window === "undefined") return () => {};
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (reduce?.matches) {
    onProgress?.(1);
    return () => {};
  }

  let rafId = 0;
  let visible = false;
  let disposed = false;

  const measure = () => {
    rafId = 0;
    if (disposed) return;
    if (reduce?.matches) {
      onProgress?.(1);
      return;
    }
    const rect = host.getBoundingClientRect();
    const vh = Math.max(1, window.innerHeight || 800);
    const startY = vh * 0.86;
    const endY = vh * 0.36;
    const center = rect.top + rect.height * 0.35;
    const progress = clamp((startY - center) / Math.max(1, startY - endY), 0, 1, 0);
    onProgress?.(progress);
  };

  const schedule = () => {
    if (!rafId && !disposed) {
      rafId = requestAnimationFrame(measure);
    }
  };

  const attachScroll = (shouldListen) => {
    if (shouldListen && !visible) {
      visible = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
      schedule();
    } else if (!shouldListen && visible) {
      visible = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };

  const io =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            if (!entries?.length) return;
            const entry = entries[entries.length - 1];
            attachScroll(entry.isIntersecting);
          },
          { rootMargin: "80px 0px" },
        )
      : null;

  if (io) {
    io.observe(host);
    measure();
  } else {
    attachScroll(true);
  }

  const onMotionChange = () => {
    if (reduce?.matches) {
      attachScroll(false);
      onProgress?.(1);
    } else {
      schedule();
    }
  };
  reduce?.addEventListener?.("change", onMotionChange);

  return () => {
    disposed = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    attachScroll(false);
    io?.disconnect();
    reduce?.removeEventListener?.("change", onMotionChange);
  };
}
