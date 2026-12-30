import {
  vertex,
  rays,
  grid,
  particleVertex,
  particleFragment,
  fluid,
  flutedGlass,
} from "./shaders.js";
import { createParticleShapes } from "./particle-shapes.js";
// Token exception: artistic effect defaults / fixed contrast ink for sampled
// backgrounds. Canvas and shader code parse hex, so these cannot be
// var(--ui-*); they are named once here instead of repeated at call sites.
export const BACKDROP_DEFAULT_COLOR = "#579eff";
const HEADER_CONTRAST_PALETTE = Object.freeze({
  dark: Object.freeze({
    foreground: "#ffffff",
    muted: "rgba(255, 255, 255, 0.86)",
    border: "rgba(255, 255, 255, 0.2)",
  }),
  light: Object.freeze({
    foreground: "#0f172a",
    muted: "rgba(15, 23, 42, 0.78)",
    border: "rgba(15, 23, 42, 0.14)",
  }),
});

export const clampNumber = (v, a, b, fallback = a) =>
  Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : fallback;
const clamp = clampNumber;
let sharedActivityHub = null;

function acquireActivityHub(reduceQuery) {
  if (
    sharedActivityHub &&
    sharedActivityHub.IO === IntersectionObserver &&
    sharedActivityHub.doc === document
  ) {
    return sharedActivityHub;
  }

  const targets = new Map();
  let disposed = false;

  const isEnvActive = () => !document.hidden && !reduceQuery?.matches;

  const notifySub = (sub, active) => {
    if (active === sub.lastActive) return;
    sub.lastActive = active;
    sub.callback(active);
  };

  const syncAll = () => {
    const envOk = isEnvActive();
    for (const set of targets.values()) {
      for (const sub of set) {
        notifySub(sub, envOk && sub.visible);
      }
    }
  };

  const io = new IntersectionObserver((entries) => {
    if (!entries?.length) return;
    const envOk = isEnvActive();
    for (const entry of entries) {
      const set = targets.get(entry.target);
      if (!set) continue;
      for (const sub of set) {
        sub.visible = entry.isIntersecting;
        notifySub(sub, envOk && sub.visible);
      }
    }
  });

  document.addEventListener("visibilitychange", syncAll);
  reduceQuery?.addEventListener?.("change", syncAll);

  const hub = {
    IO: IntersectionObserver,
    doc: document,
    subscribe(host, callback) {
      let set = targets.get(host);
      if (!set) {
        set = new Set();
        targets.set(host, set);
        io.observe(host);
      }
      const sub = { visible: true, lastActive: undefined, callback };
      set.add(sub);
      notifySub(sub, isEnvActive());
      return () => {
        if (disposed) return;
        const curSet = targets.get(host);
        if (curSet) {
          curSet.delete(sub);
          if (curSet.size === 0) {
            io.unobserve(host);
            targets.delete(host);
          }
        }
        if (targets.size === 0) {
          disposed = true;
          io.disconnect();
          document.removeEventListener("visibilitychange", syncAll);
          reduceQuery?.removeEventListener?.("change", syncAll);
          if (sharedActivityHub === hub) sharedActivityHub = null;
        }
      };
    },
  };

  sharedActivityHub = hub;
  return hub;
}

export function observeActivity(host, callback) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (
    typeof IntersectionObserver === "function" &&
    typeof IntersectionObserver.prototype?.unobserve === "function"
  ) {
    return acquireActivityHub(reduce).subscribe(host, callback);
  }

  let visible = true;
  let lastActive;
  const sync = () => {
    const nextActive = !document.hidden && !reduce?.matches && visible;
    if (nextActive === lastActive) return;
    lastActive = nextActive;
    callback(nextActive);
  };
  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          if (!entries?.length) return;
          visible = entries[entries.length - 1].isIntersecting;
          sync();
        })
      : null;
  observer?.observe(host);
  document.addEventListener("visibilitychange", sync);
  reduce?.addEventListener?.("change", sync);
  sync();
  return () => {
    observer?.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reduce?.removeEventListener?.("change", sync);
  };
}
export function mountBackdrop(host, initial = {}) {
  let options = {
    kind: "rays",
    paused: false,
    intensity: 1,
    speed: 1,
    color: BACKDROP_DEFAULT_COLOR,
    progress: 0,
    ...initial,
  };
  let canvas,
    gl,
    program,
    buffer,
    drawFrame,
    frame = 0,
    time = 0,
    last = 0,
    active = true,
    disposed = false,
    failed = false,
    hasRendered = false,
    stopActivity = () => {},
    size;
  let morphFrom = clamp(options.progress, 0, 1, 0),
    morphTo = morphFrom,
    morphStarted = 0,
    resizeRaf = 0,
    hostRect = { left: 0, top: 0, width: 0, height: 0 };
  const progressAt = (t) => {
    const portion = clamp((t - morphStarted) / 0.86, 0, 1, 1);
    return (
      morphFrom + (morphTo - morphFrom) * portion * portion * (3 - 2 * portion)
    );
  };
  const pointer = { x: 0.5, y: 0.5 },
    shaders = [],
    pointerRoot = host.parentElement ?? host;
  const state = (value) => {
    if (host.dataset.effectState !== value) {
      host.dataset.effectState = value;
    }
    options.onState?.(value);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(resizeRaf);
    frame = 0;
    resizeRaf = 0;
    last = 0;
  };
  const cleanGPU = (loseCtx = false) => {
    if (gl) {
      shaders.splice(0).forEach((shader) => gl.deleteShader(shader));
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      if (loseCtx) gl.getExtension?.("WEBGL_lose_context")?.loseContext?.();
    }
    buffer = program = undefined;
    gl = undefined;
  };
  const draw = (stamp) => {
    frame = 0;
    if (disposed || failed || !host.isConnected) return;
    time += last
      ? Math.min(stamp - last, 50) * 0.001 * clamp(options.speed, 0, 3, 1)
      : 0;
    last = stamp;
    drawFrame?.(time);
    if (active && !options.paused && options.speed !== 0)
      frame = requestAnimationFrame(draw);
  };
  function sync(forceDraw = false) {
    stop();
    if (disposed || failed) return;
    const running = active && !options.paused && options.speed !== 0;
    const nextPaused = String(!running);
    if (host.dataset.paused !== nextPaused) {
      host.dataset.paused = nextPaused;
    }
    state(running ? "running" : "paused");
    if (running) {
      drawFrame?.(time);
      hasRendered = true;
      if (drawFrame && host.isConnected) frame = requestAnimationFrame(draw);
    } else if (!hasRendered || forceDraw) {
      drawFrame?.(time);
      hasRendered = true;
    }
  }
  const refreshRect = () => {
    if (disposed || !host.isConnected) return;
    const box = host.getBoundingClientRect();
    hostRect = {
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
    };
  };
  const move = (event) => {
    if (!active || options.paused || event.pointerType === "touch") return;
    if (hostRect.width <= 0 || hostRect.height <= 0) refreshRect();
    if (hostRect.width <= 0 || hostRect.height <= 0) return;
    pointer.x = clamp((event.clientX - hostRect.left) / hostRect.width, 0, 1, 0.5);
    pointer.y = clamp((event.clientY - hostRect.top) / hostRect.height, 0, 1, 0.5);
  };
  const lost = (event) => {
    event.preventDefault();
    stop();
    failed = true;
    state("fallback");
    host.dataset.paused = "true";
  };
  const restored = () => init();
  function removeCanvas() {
    if (canvas) {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      canvas.remove();
    }
    canvas = undefined;
  }
  function resize() {
    resizeRaf = 0;
    if (disposed || !canvas) return;
    const box = host.getBoundingClientRect(),
      dpr = Math.min(window.devicePixelRatio || 1, 2);
    hostRect = {
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
    };
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
    gl?.viewport(0, 0, canvas.width, canvas.height);
    sync(true);
  }
  const scheduleResize = () => {
    if (disposed || resizeRaf) return;
    resizeRaf = requestAnimationFrame(resize);
  };
  function init() {
    stop();
    cleanGPU();
    removeCanvas();
    failed = false;
    drawFrame = undefined;
    host.dataset.kind = options.kind;
    host.style.setProperty(
      "--ui-effect-color",
      /^#[\da-f]{6}$/i.test(options.color) ? options.color : BACKDROP_DEFAULT_COLOR,
    );
    host.style.setProperty(
      "--ui-effect-intensity",
      String(clamp(options.intensity, 0, 2, 1)),
    );
    if (options.kind === "nebula") {
      sync();
      return;
    }
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.append(canvas);
    try {
      if (options.kind === "particles") {
        const ctx = canvas.getContext("2d");
        if (!ctx) throw Error("Canvas 2D unavailable");
        // Fixed seeds keep identity stable across pause, resize, and rerender.
        const dots = Array.from({ length: 64 }, (_, i) => ({
          x: ((i * 73 + 19) % 101) / 101,
          y: ((i * 47 + 7) % 103) / 103,
          r: 0.6 + (i % 4) * 0.45,
          s: 0.4 + (i % 7) * 0.07,
        }));
        drawFrame = (t) => {
          const { width: w, height: h } = canvas;
          ctx.clearRect(0, 0, w, h);
          const tint = /^#[\da-f]{6}$/i.test(options.color)
            ? options.color
            : BACKDROP_DEFAULT_COLOR;
          ctx.fillStyle = tint;
          ctx.shadowColor = tint;
          ctx.shadowBlur = 12;
          dots.forEach((p, i) => {
            const x = (p.x + Math.sin(t * p.s + i) * 0.025) * w,
              y = ((((p.y - t * 0.012 * p.s) % 1) + 1) % 1) * h;
            ctx.globalAlpha =
              (0.25 + 0.55 * (Math.sin(t * p.s + i) * 0.5 + 0.5)) *
              clamp(options.intensity, 0, 2, 1);
            ctx.beginPath();
            ctx.arc(
              x,
              y,
              p.r * Math.min(window.devicePixelRatio || 1, 2),
              0,
              Math.PI * 2,
            );
            ctx.fill();
          });
          ctx.globalAlpha = 1;
        };
      } else {
        gl = canvas.getContext("webgl", {
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
        if (!gl) throw Error("WebGL unavailable");
        const compile = (type, source) => {
          const shader = gl.createShader(type);
          if (!shader) throw Error("Shader allocation failed");
          shaders.push(shader);
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw Error("Shader compile failed");
          return shader;
        };
        program = gl.createProgram();
        if (!program) throw Error("Program allocation failed");
        const field = options.kind === "particle-field";
        gl.attachShader(
          program,
          compile(gl.VERTEX_SHADER, field ? particleVertex : vertex),
        );
        const fragmentShader = field
          ? particleFragment
          : options.kind === "grid"
            ? grid
            : options.kind === "fluid"
              ? fluid
              : options.kind === "fluted-glass"
                ? flutedGlass
                : rays;
        gl.attachShader(
          program,
          compile(gl.FRAGMENT_SHADER, fragmentShader),
        );
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
          throw Error("Shader link failed");
        shaders.splice(0).forEach((shader) => gl.deleteShader(shader));
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.useProgram(program);
        const count = host.getBoundingClientRect().width < 720 ? 5000 : 16000;
        if (field) {
          const shapes = createParticleShapes(count),
            vertices = new Float32Array(count * 15);
          for (let i = 0; i < count; i++)
            for (let shape = 0; shape < 5; shape++) {
              vertices.set(
                shapes[shape].subarray(i * 3, i * 3 + 3),
                i * 15 + shape * 3,
              );
            }
          gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
          for (let shape = 0; shape < 5; shape++) {
            const location = gl.getAttribLocation(program, `shape${shape}`);
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(
              location,
              3,
              gl.FLOAT,
              false,
              60,
              shape * 12,
            );
          }
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          host.dataset.particleCount = String(count);
        } else {
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 3, -1, -1, 3]),
            gl.STATIC_DRAW,
          );
          const position = gl.getAttribLocation(program, "position");
          gl.enableVertexAttribArray(position);
          gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
          delete host.dataset.particleCount;
        }
        const uniforms = Object.fromEntries(
          [
            "time",
            "resolution",
            "pointer",
            "tint",
            "intensity",
            "progress",
          ].map((key) => [key, gl.getUniformLocation(program, key)]),
        );
        drawFrame = (t) => {
          const hex = /^#[\da-f]{6}$/i.test(options.color)
            ? options.color
            : BACKDROP_DEFAULT_COLOR;
          gl.useProgram(program);
          gl.uniform1f(uniforms.time, t);
          gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
          gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
          gl.uniform3f(
            uniforms.tint,
            ...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255),
          );
          gl.uniform1f(uniforms.intensity, clamp(options.intensity, 0, 2, 1));
          if (!active || options.paused || options.speed === 0)
            morphFrom = morphTo;
          const progress = progressAt(t);
          if (uniforms.progress) gl.uniform1f(uniforms.progress, progress);
          if (field) {
            host.dataset.progress = progress.toFixed(3);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.POINTS, 0, count);
          } else gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        canvas.addEventListener("webglcontextlost", lost);
        canvas.addEventListener("webglcontextrestored", restored);
      }
      resize();
    } catch {
      failed = true;
      stop();
      cleanGPU();
      removeCanvas();
      host.dataset.paused = "true";
      state("fallback");
    }
  }
  size = new ResizeObserver(scheduleResize);
  size.observe(host);
  pointerRoot.addEventListener("pointerenter", refreshRect, { passive: true });
  pointerRoot.addEventListener("pointermove", move, { passive: true });
  init();
  stopActivity = observeActivity(host, (value) => {
    active = value;
    sync();
  });
  return {
    update(next) {
      if (disposed) return;
      const rebuild = next.kind !== undefined && next.kind !== options.kind;
      if (next.progress !== undefined && next.progress !== options.progress) {
        morphFrom = progressAt(time);
        morphTo = clamp(next.progress, 0, 1, 0);
        morphStarted = time;
      }
      options = { ...options, ...next };
      if (rebuild) init();
      else {
        host.style.setProperty(
          "--ui-effect-color",
          /^#[\da-f]{6}$/i.test(options.color) ? options.color : BACKDROP_DEFAULT_COLOR,
        );
        host.style.setProperty(
          "--ui-effect-intensity",
          String(clamp(options.intensity, 0, 2, 1)),
        );
        sync(true);
      }
    },
    retry() {
      if (!disposed) init();
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      stop();
      stopActivity();
      size.disconnect();
      pointerRoot.removeEventListener("pointerenter", refreshRect);
      pointerRoot.removeEventListener("pointermove", move);
      cleanGPU(true);
      removeCanvas();
      state("disposed");
    },
  };
}
export function mountCharacters(host, initial = {}) {
  let options = { mode: "idle", paused: false, ...initial },
    active = true,
    frame = 0,
    latestX = 0,
    latestY = 0;
  const scene = document.createElement("div");
  scene.className = "ui-auth-character-stage";
  for (const shape of ["tall", "dark", "coral", "gold"]) {
    const body = document.createElement("div");
    body.className = "ui-auth-character ui-auth-" + shape;
    body.innerHTML =
      '<span class="ui-auth-face"><span class="ui-auth-eye"><i></i></span><span class="ui-auth-eye"><i></i></span><span class="ui-auth-mouth"></span></span>';
    scene.append(body);
  }
  host.append(scene);
  const resetLook = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    host.style.setProperty("--look-x", "0px");
    host.style.setProperty("--look-y", "0px");
    host.style.setProperty("--lean", "0deg");
  };
  const sync = () => {
    host.dataset.mode = options.mode;
    host.dataset.paused = String(options.paused || !active);
    if (options.paused || !active) resetLook();
  };
  const stopActivity = observeActivity(host, (value) => {
    active = value;
    sync();
  });
  const applyLook = () => {
    frame = 0;
    if (!active || options.paused || !host.isConnected) return;
    const box = host.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return;
    const dx = clamp(
        (latestX - box.left - box.width / 2) / box.width,
        -1,
        1,
        0,
      ),
      dy = clamp(
        (latestY - box.top - box.height / 2) / box.height,
        -1,
        1,
        0,
      );
    host.style.setProperty("--look-x", `${dx * 3}px`);
    host.style.setProperty("--look-y", `${dy * 2}px`);
    host.style.setProperty("--lean", `${dx * -3}deg`);
  };
  const move = (event) => {
    if (!active || options.paused || event.pointerType === "touch") return;
    latestX = event.clientX;
    latestY = event.clientY;
    if (!frame) frame = requestAnimationFrame(applyLook);
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("blur", resetLook);
  sync();
  return {
    update(next) {
      options = { ...options, ...next };
      sync();
    },
    destroy() {
      cancelAnimationFrame(frame);
      stopActivity();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", resetLook);
      scene.remove();
    },
  };
}
export function trackIndicator(host) {
  let rafId = 0;
  const update = () => {
    rafId = 0;
    if (!host.isConnected) return;
    const selected = host.querySelector('[aria-current="page"]');
    if (!selected) return;
    const r = selected.getBoundingClientRect(),
      box = host.getBoundingClientRect();
    host.style.setProperty(
      "--indicator-x",
      `${r.left - box.left + host.scrollLeft}px`,
    );
    host.style.setProperty(
      "--indicator-y",
      `${r.top - box.top + host.scrollTop}px`,
    );
    host.style.setProperty("--indicator-width", `${r.width}px`);
    host.style.setProperty("--indicator-height", `${r.height}px`);
  };
  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };
  const resize = new ResizeObserver(schedule),
    mutation = new MutationObserver(() => {
      host.querySelectorAll("button").forEach((el) => resize.observe(el));
      schedule();
    });
  resize.observe(host);
  host.querySelectorAll("button").forEach((el) => resize.observe(el));
  mutation.observe(host, {
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-current"],
    childList: true,
  });
  update();
  return () => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    resize.disconnect();
    mutation.disconnect();
  };
}

function springStep(pos, vel, target, stiffness, damping, dt) {
  const acc = (target - pos) * stiffness - vel * damping;
  const nextVel = vel + acc * dt;
  return [pos + nextVel * dt, nextVel];
}

export function trackDualSpringIndicator(host, options = {}) {
  if (!host || typeof window === "undefined") return () => {};
  const MAX_SPRING_FRAMES = 240;
  const selector =
    options.selector ??
    '[data-state="active"], [aria-selected="true"], [aria-current="page"]';
  const leadingStiffness = clamp(options.leadingStiffness, 10, 2000, 420);
  const leadingDamping = clamp(options.leadingDamping, 1, 200, 28);
  const trailingStiffness = clamp(options.trailingStiffness, 10, 2000, 185);
  const trailingDamping = clamp(options.trailingDamping, 1, 200, 22);
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let left = 0;
  let right = 0;
  let vLeft = 0;
  let vRight = 0;
  let targetLeft = 0;
  let targetRight = 0;
  let initialized = false;
  let movingRight = true;
  let rafId = 0;
  let measureRaf = 0;
  let lastStamp = 0;
  let frames = 0;

  const paint = (x, w, y, h, visible) => {
    const safeW = Math.max(0, w);
    host.style.setProperty("--ui-tab-indicator-x", `${x.toFixed(2)}px`);
    host.style.setProperty("--ui-tab-indicator-w", `${safeW.toFixed(2)}px`);
    if (y !== undefined && h !== undefined) {
      host.style.setProperty("--ui-tab-indicator-y", `${y.toFixed(2)}px`);
      host.style.setProperty("--ui-tab-indicator-h", `${Math.max(0, h).toFixed(2)}px`);
    }
    host.style.setProperty(
      "--ui-tab-indicator-scale",
      (safeW / 100).toFixed(4),
    );
    host.style.setProperty("--ui-tab-indicator-opacity", visible ? "1" : "0");
    if (visible) host.dataset.indicatorReady = "true";
    else delete host.dataset.indicatorReady;
  };

  let targetTop = 0;
  let targetHeight = 0;

  const snap = (l, r, visible = true) => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    lastStamp = 0;
    frames = 0;
    left = targetLeft = l;
    right = targetRight = r;
    vLeft = 0;
    vRight = 0;
    paint(left, right - left, targetTop, targetHeight, visible);
  };

  const tick = (stamp) => {
    rafId = 0;
    if (!host.isConnected) {
      snap(targetLeft, targetRight, false);
      return;
    }
    if (document.hidden || ++frames >= MAX_SPRING_FRAMES) {
      snap(targetLeft, targetRight, true);
      return;
    }
    const rawDt = lastStamp ? (stamp - lastStamp) / 1000 : 1 / 60;
    const dt = clamp(rawDt, 0.001, 0.032, 1 / 60);
    lastStamp = stamp;
    const substeps = dt > 0.016 ? 2 : 1;
    const h = dt / substeps;
    const kL = movingRight ? trailingStiffness : leadingStiffness;
    const dL = movingRight ? trailingDamping : leadingDamping;
    const kR = movingRight ? leadingStiffness : trailingStiffness;
    const dR = movingRight ? leadingDamping : trailingDamping;
    for (let i = 0; i < substeps; i++) {
      [left, vLeft] = springStep(left, vLeft, targetLeft, kL, dL, h);
      [right, vRight] = springStep(right, vRight, targetRight, kR, dR, h);
    }
    const settled =
      Math.abs(left - targetLeft) < 0.25 &&
      Math.abs(right - targetRight) < 0.25 &&
      Math.abs(vLeft) < 0.5 &&
      Math.abs(vRight) < 0.5;
    if (settled) {
      snap(targetLeft, targetRight, true);
      return;
    }
    paint(Math.min(left, right), Math.abs(right - left), targetTop, targetHeight, true);
    rafId = requestAnimationFrame(tick);
  };

  const measure = () => {
    const selected = host.querySelector(selector);
    if (!selected) {
      snap(0, 0, false);
      return;
    }
    const rect = selected.getBoundingClientRect();
    const box = host.getBoundingClientRect();
    const nextLeft =
      selected.offsetParent === host
        ? selected.offsetLeft
        : rect.left - box.left + host.scrollLeft;
    const nextTop =
      selected.offsetParent === host && typeof selected.offsetTop === "number"
        ? selected.offsetTop
        : (rect.top ?? 0) - (box.top ?? 0) + (host.scrollTop || 0);
    targetTop = nextTop;
    targetHeight = rect.height ?? 0;
    const nextRight = nextLeft + rect.width;
    if (rect.width <= 0) {
      snap(nextLeft, nextRight, false);
      return;
    }
    if (!initialized || reduce?.matches || document.hidden) {
      initialized = true;
      snap(nextLeft, nextRight, true);
      return;
    }
    if (
      Math.abs(nextLeft - targetLeft) < 0.2 &&
      Math.abs(nextRight - targetRight) < 0.2
    ) {
      return;
    }
    movingRight = nextLeft + nextRight >= left + right;
    targetLeft = nextLeft;
    targetRight = nextRight;
    frames = 0;
    if (!rafId) {
      lastStamp = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  const scheduleMeasure = () => {
    if (!measureRaf) {
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
      });
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      if (measureRaf) {
        cancelAnimationFrame(measureRaf);
        measureRaf = 0;
      }
      if (rafId) snap(targetLeft, targetRight, true);
    }
  };

  const observeTargets = () => {
    resize.disconnect();
    resize.observe(host);
    host.querySelectorAll('[role="tab"], button, a').forEach((el) =>
      resize.observe(el),
    );
  };

  const resize = new ResizeObserver(scheduleMeasure);
  const mutation = new MutationObserver((records) => {
    if (
      !Array.isArray(records) ||
      records.length === 0 ||
      records.some((r) => r.type === "childList")
    ) {
      observeTargets();
    }
    measure();
  });
  observeTargets();
  mutation.observe(host, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-state", "aria-selected", "aria-current"],
    childList: true,
  });
  host.addEventListener("scroll", scheduleMeasure, { passive: true });
  reduce?.addEventListener?.("change", measure);
  document.addEventListener("visibilitychange", onVisibility);
  measure();

  return () => {
    cancelAnimationFrame(rafId);
    cancelAnimationFrame(measureRaf);
    rafId = 0;
    measureRaf = 0;
    resize.disconnect();
    mutation.disconnect();
    host.removeEventListener("scroll", scheduleMeasure);
    reduce?.removeEventListener?.("change", measure);
    document.removeEventListener("visibilitychange", onVisibility);
    delete host.dataset.indicatorReady;
  };
}

export function trackFolderTabsIndicator(host, options = {}) {
  if (!host || typeof window === "undefined") return () => {};
  const selector =
    options.selector ??
    '[data-state="active"], [aria-selected="true"], [aria-current="page"]';
  const leadMs = clamp(options.leadMs, 0, 1200, 240);
  const trailMs = clamp(options.trailMs, 0, 1600, 420);
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let initialized = false;
  let lastCenter = 0;
  let measureRaf = 0;
  let armRaf = 0;

  const isReducedMotion = () => {
    if (reduce?.matches) return true;
    const motion = host.closest?.("[data-ui-motion]")?.getAttribute("data-ui-motion");
    return motion === "none" || motion === "reduced";
  };

  const applyWidths = (leftW, rightW, instant, movingRight) => {
    const safeLeft = Math.max(0, leftW);
    const safeRight = Math.max(0, rightW);
    const leftDur = instant ? 0 : movingRight ? trailMs : leadMs;
    const rightDur = instant ? 0 : movingRight ? leadMs : trailMs;
    host.style.setProperty("--ui-folder-left-w", `${safeLeft.toFixed(2)}px`);
    host.style.setProperty("--ui-folder-right-w", `${safeRight.toFixed(2)}px`);
    host.style.setProperty("--ui-folder-left-dur", `${leftDur}ms`);
    host.style.setProperty("--ui-folder-right-dur", `${rightDur}ms`);
    if (safeLeft <= 0.5) host.dataset.folderEdgeLeft = "true";
    else delete host.dataset.folderEdgeLeft;
    if (safeRight <= 0.5) host.dataset.folderEdgeRight = "true";
    else delete host.dataset.folderEdgeRight;
    host.dataset.folderReady = "true";
  };

  const measure = (forceInstant = false) => {
    const selected = host.querySelector(selector);
    if (!selected) {
      delete host.dataset.folderReady;
      delete host.dataset.folderAnimated;
      return;
    }
    const hostRect = host.getBoundingClientRect();
    const tabRect = selected.getBoundingClientRect();
    const totalW = Math.max(host.scrollWidth || 0, hostRect.width || 0);
    if (totalW <= 0 || tabRect.width <= 0) return;

    const rawLeft = tabRect.left - hostRect.left + (host.scrollLeft || 0);
    const leftW = Math.max(0, Math.min(totalW, rawLeft));
    const rightW = Math.max(0, totalW - (leftW + tabRect.width));
    const center = leftW + tabRect.width / 2;
    const instant = forceInstant || !initialized || isReducedMotion() || document.hidden;
    const movingRight = center >= lastCenter;

    lastCenter = center;
    applyWidths(leftW, rightW, instant, movingRight);

    if (!initialized) {
      initialized = true;
      cancelAnimationFrame(armRaf);
      armRaf = requestAnimationFrame(() => {
        armRaf = 0;
        if (host.isConnected) host.dataset.folderAnimated = "true";
      });
    }
  };

  const scheduleMeasure = (forceInstant = false) => {
    if (measureRaf) cancelAnimationFrame(measureRaf);
    measureRaf = requestAnimationFrame(() => {
      measureRaf = 0;
      measure(forceInstant);
    });
  };

  const observeTargets = () => {
    resize.disconnect();
    resize.observe(host);
    host.querySelectorAll('[role="tab"], button, a').forEach((el) =>
      resize.observe(el),
    );
  };

  const onResize = () => scheduleMeasure(true);
  const resize = new ResizeObserver(onResize);
  const mutation = new MutationObserver((records) => {
    if (
      !Array.isArray(records) ||
      records.length === 0 ||
      records.some((r) => r.type === "childList")
    ) {
      observeTargets();
    }
    measure(false);
  });

  observeTargets();
  mutation.observe(host, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-state", "aria-selected", "aria-current"],
    childList: true,
  });
  const onReduceChange = () => measure(true);
  reduce?.addEventListener?.("change", onReduceChange);
  const onFontsReady = () => {
    if (host.isConnected) measure(true);
  };
  document.fonts?.ready?.then?.(onFontsReady);
  measure(true);

  return () => {
    cancelAnimationFrame(measureRaf);
    cancelAnimationFrame(armRaf);
    measureRaf = 0;
    armRaf = 0;
    resize.disconnect();
    mutation.disconnect();
    reduce?.removeEventListener?.("change", onReduceChange);
    delete host.dataset.folderReady;
    delete host.dataset.folderAnimated;
    delete host.dataset.folderEdgeLeft;
    delete host.dataset.folderEdgeRight;
    host.style.removeProperty("--ui-folder-left-w");
    host.style.removeProperty("--ui-folder-right-w");
    host.style.removeProperty("--ui-folder-left-dur");
    host.style.removeProperty("--ui-folder-right-dur");
  };
}

function parseRgbChannels(color) {
  if (typeof color !== "string") return null;
  const raw = color.trim();
  if (!raw) return null;
  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      if ([r, g, b, a].some(Number.isNaN)) return null;
      return [r, g, b, a];
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if ([r, g, b, a].some(Number.isNaN)) return null;
      return [r, g, b, a];
    }
    return null;
  }
  const rgbMatch = raw.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (!rgbMatch) return null;
  const r = Number(rgbMatch[1]);
  const g = Number(rgbMatch[2]);
  const b = Number(rgbMatch[3]);
  let a = 1;
  if (rgbMatch[4] !== undefined) {
    a = rgbMatch[4].endsWith("%")
      ? Number(rgbMatch[4].slice(0, -1)) / 100
      : Number(rgbMatch[4]);
  }
  if (![r, g, b, a].every(Number.isFinite)) return null;
  return [
    clamp(r, 0, 255, 0),
    clamp(g, 0, 255, 0),
    clamp(b, 0, 255, 0),
    clamp(a, 0, 1, 1),
  ];
}

export function parseColorLuminance(color) {
  const rgba = parseRgbChannels(color);
  if (!rgba || rgba[3] <= 0.01) return null;
  const linearize = (ch) => {
    const c = ch / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * linearize(rgba[0]) +
    0.7152 * linearize(rgba[1]) +
    0.0722 * linearize(rgba[2])
  );
}

export function resolveHeaderContrast(color, threshold = 0.35) {
  const luminance = parseColorLuminance(color);
  if (luminance === null) return null;
  const limit = clamp(threshold, 0, 1, 0.35);
  if (luminance < limit) {
    return { luminance, tone: "dark", ...HEADER_CONTRAST_PALETTE.dark };
  }
  return { luminance, tone: "light", ...HEADER_CONTRAST_PALETTE.light };
}

export function sampleElementTint(source) {
  if (!source || typeof document === "undefined") return null;
  try {
    const tag = source.tagName?.toUpperCase();
    if (tag === "IMG" || tag === "CANVAS") {
      if (tag === "IMG" && (!source.complete || source.naturalWidth === 0)) {
        return null;
      }
      const probe = document.createElement("canvas");
      probe.width = 16;
      probe.height = 16;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(source, 0, 0, 16, 16);
      const { data } = ctx.getImageData(0, 0, 16, 4);
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 24) continue;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }
      if (!count) return null;
      const toHex = (v) =>
        Math.round(v / count)
          .toString(16)
          .padStart(2, "0");
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
    const attrTint =
      source.dataset?.uiTint || source.getAttribute?.("data-ui-tint");
    if (attrTint && parseColorLuminance(attrTint) !== null) return attrTint;
    const bg = window.getComputedStyle?.(source)?.backgroundColor;
    if (bg && parseColorLuminance(bg) !== null) return bg;
    return null;
  } catch {
    return null;
  }
}

export function observeScrollCollapse(target, options = {}) {
  if (!target || typeof window === "undefined") return () => {};
  const threshold =
    Number.isFinite(options.threshold) && options.threshold > 0
      ? options.threshold
      : 96;
  const scroller = options.scrollContainer ?? window;
  const onProgress = options.onProgress;
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const scrollTop =
      scroller === window
        ? window.scrollY || document.documentElement?.scrollTop || 0
        : scroller.scrollTop || 0;
    const progress = clamp(scrollTop / threshold, 0, 1, 0);
    const collapsed = progress >= 0.85;
    target.style.setProperty("--ui-header-progress", progress.toFixed(3));
    target.dataset.collapsed = collapsed ? "true" : "false";
    onProgress?.(progress, collapsed);
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  scroller.addEventListener?.("scroll", schedule, { passive: true });
  update();

  return () => {
    cancelAnimationFrame(rafId);
    scroller.removeEventListener?.("scroll", schedule);
  };
}

export function enableAutoHideScrollbars(options = {}) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }
  const root = options.root ?? document.documentElement;
  const idleMs =
    Number.isFinite(options.idleMs) && options.idleMs > 0 ? options.idleMs : 850;
  if (!root) return () => {};
  root.dataset.uiScrollbarAutohide = "true";
  const timers = new Map();

  const onScroll = (event) => {
    const target =
      event.target === document || event.target === window
        ? root
        : event.target instanceof HTMLElement
          ? event.target
          : null;
    if (!target) return;
    if (target.dataset.uiScrolling !== "true") {
      target.dataset.uiScrolling = "true";
    }
    const prev = timers.get(target);
    if (prev !== undefined) window.clearTimeout(prev);
    const timer = window.setTimeout(() => {
      delete target.dataset.uiScrolling;
      timers.delete(target);
    }, idleMs);
    timers.set(target, timer);
  };

  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll, { capture: true });
    for (const [node, timer] of timers.entries()) {
      window.clearTimeout(timer);
      delete node.dataset.uiScrolling;
    }
    timers.clear();
    delete root.dataset.uiScrollbarAutohide;
  };
}

let effectThemeSwitchToken = 0;
let effectInThemeCallback = false;

export function suppressThemeSwitchTransitions(targetRoot) {
  if (typeof document === "undefined") return () => {};
  const root = targetRoot ?? document.documentElement;
  if (!root?.dataset) return () => {};
  const token = ++effectThemeSwitchToken;
  root.dataset.uiThemeSwitching = "true";
  const clear = () => {
    if (effectThemeSwitchToken === token && root?.dataset) {
      delete root.dataset.uiThemeSwitching;
    }
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      requestAnimationFrame(clear);
    });
  } else {
    setTimeout(clear, 32);
  }
  return clear;
}

export function withThemeTransition(applyTheme) {
  if (typeof applyTheme !== "function") return;
  if (typeof document === "undefined" || effectInThemeCallback) {
    applyTheme();
    return;
  }
  const root = document.documentElement;
  const token = ++effectThemeSwitchToken;
  const clearSwitching = () => {
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (effectThemeSwitchToken === token && root?.dataset) {
            delete root.dataset.uiThemeSwitching;
          }
        });
      });
    } else if (effectThemeSwitchToken === token && root?.dataset) {
      delete root.dataset.uiThemeSwitching;
    }
  };
  const runApply = () => {
    effectInThemeCallback = true;
    try {
      applyTheme();
    } finally {
      effectInThemeCallback = false;
    }
  };
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (root?.dataset) root.dataset.uiThemeSwitching = "true";
  if (typeof document.startViewTransition === "function" && !reduce?.matches) {
    try {
      const transition = document.startViewTransition(runApply);
      transition?.ready?.catch?.(() => {});
      Promise.resolve(transition?.finished)
        .catch(() => {})
        .finally(clearSwitching);
      return;
    } catch {
      // Fall through to synchronous fallback if ViewTransition cannot start
    }
  }
  try {
    runApply();
    if (root) void root.offsetHeight;
  } finally {
    clearSwitching();
  }
}

export function observeSmartHeader(target, options = {}) {
  if (!target || typeof window === "undefined") return () => {};
  const delta =
    Number.isFinite(options.delta) && options.delta > 0 ? options.delta : 10;
  const topOffset =
    Number.isFinite(options.topOffset) && options.topOffset >= 0
      ? options.topOffset
      : 64;
  const scroller = options.scrollContainer ?? window;
  const readTop = () =>
    scroller === window
      ? window.scrollY || document.documentElement?.scrollTop || 0
      : scroller.scrollTop || 0;
  let lastY = readTop();
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const y = readTop();
    if (y <= topOffset) {
      target.dataset.headerHidden = "false";
      lastY = y;
      return;
    }
    const diff = y - lastY;
    if (Math.abs(diff) < delta) return;
    target.dataset.headerHidden = diff > 0 ? "true" : "false";
    lastY = y;
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  target.dataset.headerHidden = "false";
  scroller.addEventListener?.("scroll", schedule, { passive: true });
  return () => {
    cancelAnimationFrame(rafId);
    scroller.removeEventListener?.("scroll", schedule);
    delete target.dataset.headerHidden;
  };
}

export function startSafeViewTransition(updateDom, options = {}) {
  const run = () => {
    try {
      return updateDom?.();
    } catch {
      return undefined;
    }
  };
  const moveFocus = () => {
    const target = options?.focusTarget;
    if (!target || typeof document === "undefined") return;
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    const active = document.activeElement;
    if (active && active !== el && el.contains?.(active)) return;
    el.focus?.({ preventScroll: true });
  };
  if (
    typeof document === "undefined" ||
    typeof document.startViewTransition !== "function"
  ) {
    const res = run();
    if (res && typeof res.then === "function") res.finally(moveFocus);
    else moveFocus();
    return null;
  }
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced) {
    const res = run();
    if (res && typeof res.then === "function") res.finally(moveFocus);
    else moveFocus();
    return null;
  }
  const transition = document.startViewTransition(() => run());
  transition?.ready?.catch?.(() => {});
  transition?.updateCallbackDone?.catch?.(() => {});
  transition?.finished?.then?.(moveFocus, moveFocus);
  return transition;
}

export function stepAnalyticSpring(state, target, config = {}, dt = 1 / 60) {
  const goal = Number.isFinite(target) ? target : 0;
  const val0 = Number.isFinite(state?.value) ? state.value : goal;
  const vel0 = Number.isFinite(state?.velocity) ? state.velocity : 0;
  const stiffness = clamp(Number(config.stiffness), 1, 5000, 380);
  const damping = clamp(Number(config.damping), 0.1, 500, 26);
  const mass = clamp(Number(config.mass), 0.1, 100, 1);
  const restDelta = clamp(Number(config.restDelta), 1e-6, 0.1, 0.0005);
  const restSpeed = clamp(Number(config.restSpeed), 1e-6, 1, 0.005);
  const stepDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;

  const x0 = val0 - goal;
  if (stepDt === 0) {
    const settled = Math.abs(x0) <= restDelta && Math.abs(vel0) <= restSpeed;
    return settled
      ? { value: goal, velocity: 0, settled: true }
      : { value: val0, velocity: vel0, settled: false };
  }

  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  let x = 0;
  let v = 0;

  if (zeta < 0.999) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omega0 * stepDt);
    const B = (vel0 + zeta * omega0 * x0) / omegaD;
    const cos = Math.cos(omegaD * stepDt);
    const sin = Math.sin(omegaD * stepDt);
    x = decay * (x0 * cos + B * sin);
    v = decay * ((B * omegaD - zeta * omega0 * x0) * cos - (x0 * omegaD + zeta * omega0 * B) * sin);
  } else if (zeta <= 1.001) {
    const decay = Math.exp(-omega0 * stepDt);
    const c = vel0 + omega0 * x0;
    x = decay * (x0 + c * stepDt);
    v = decay * (vel0 - c * omega0 * stepDt);
  } else {
    const s = omega0 * Math.sqrt(zeta * zeta - 1);
    const r1 = -omega0 * zeta + s;
    const r2 = -omega0 * zeta - s;
    const c2 = (vel0 - r1 * x0) / (r2 - r1);
    const c1 = x0 - c2;
    const e1 = Math.exp(r1 * stepDt);
    const e2 = Math.exp(r2 * stepDt);
    x = c1 * e1 + c2 * e2;
    v = c1 * r1 * e1 + c2 * r2 * e2;
  }

  if (Math.abs(x) <= restDelta && Math.abs(v) <= restSpeed) {
    return { value: goal, velocity: 0, settled: true };
  }
  return { value: goal + x, velocity: v, settled: false };
}

export function createAnalyticSpring(initial = 0, config = {}) {
  const start = Number.isFinite(initial) ? initial : 0;
  let state = { value: start, velocity: 0, settled: true };
  let target = start;
  return {
    get value() {
      return state.value;
    },
    get velocity() {
      return state.velocity;
    },
    get target() {
      return target;
    },
    setTarget(next) {
      target = Number.isFinite(next) ? next : target;
      state.settled = false;
    },
    snap(next) {
      const v = Number.isFinite(next) ? next : target;
      target = v;
      state = { value: v, velocity: 0, settled: true };
      return state;
    },
    step(dt = 1 / 60) {
      state = stepAnalyticSpring(state, target, config, dt);
      return state;
    },
    isSettled() {
      return state.settled;
    },
  };
}

export function attachLiquidPress(host, options = {}) {
  if (!host || typeof window === "undefined") return () => {};
  const reduceMotion = () =>
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  const springCfg = {
    stiffness: Number.isFinite(options.stiffness) ? options.stiffness : 380,
    damping: Number.isFinite(options.damping) ? options.damping : 26,
    mass: Number.isFinite(options.mass) ? options.mass : 1,
    restDelta: 0.0005,
    restSpeed: 0.004,
  };
  const scaleSpring = createAnalyticSpring(1, springCfg);
  const xSpring = createAnalyticSpring(0, { ...springCfg, restDelta: 0.02, restSpeed: 0.2 });
  const ySpring = createAnalyticSpring(0, { ...springCfg, restDelta: 0.02, restSpeed: 0.2 });

  const pointerScale = clamp(Number(options.pointerPressScale), 0.85, 1.15, 0.985);
  const touchScale = clamp(Number(options.touchPressScale), 0.85, 1.2, 1.035);
  const pointerFollow = clamp(Number(options.pointerFollow), 0, 0.5, 0.045);
  const touchFollow = clamp(Number(options.touchFollow), 0, 0.5, 0.14);
  const maxOffset = clamp(Number(options.maxOffset), 0, 32, 10);

  let activePointerId = null;
  let isTouch = false;
  let originX = 0;
  let originY = 0;
  let rafId = 0;
  let lastTime = 0;

  const applyVars = () => {
    host.style.setProperty("--ui-press-scale", scaleSpring.value.toFixed(4));
    host.style.setProperty("--ui-press-x", `${xSpring.value.toFixed(2)}px`);
    host.style.setProperty("--ui-press-y", `${ySpring.value.toFixed(2)}px`);
  };

  const tick = (now) => {
    rafId = 0;
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;
    scaleSpring.step(dt);
    xSpring.step(dt);
    ySpring.step(dt);
    applyVars();
    if (!scaleSpring.isSettled() || !xSpring.isSettled() || !ySpring.isSettled()) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  };

  const schedule = () => {
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  const detachPressGuards = () => {
    window.removeEventListener("blur", release);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onDocHide);
    }
  };

  const release = () => {
    detachPressGuards();
    activePointerId = null;
    delete host.dataset.pressed;
    scaleSpring.setTarget(1);
    xSpring.setTarget(0);
    ySpring.setTarget(0);
    if (reduceMotion() || (typeof document !== "undefined" && document.hidden)) {
      scaleSpring.snap(1);
      xSpring.snap(0);
      ySpring.snap(0);
      applyVars();
      return;
    }
    schedule();
  };

  function onDocHide() {
    if (typeof document !== "undefined" && document.hidden) release();
  }

  const onPointerDown = (e) => {
    if (e.button > 0 && e.pointerType !== "touch") return;
    activePointerId = e.pointerId;
    isTouch = e.pointerType === "touch";
    originX = e.clientX;
    originY = e.clientY;
    host.dataset.pressed = "true";
    window.addEventListener("blur", release);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onDocHide);
    }
    if (reduceMotion()) return;
    scaleSpring.setTarget(isTouch ? touchScale : pointerScale);
    schedule();
  };

  const onPointerMove = (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId || reduceMotion()) return;
    const follow = isTouch ? touchFollow : pointerFollow;
    const limit = isTouch ? maxOffset * 1.4 : maxOffset * 0.8;
    const dx = clamp((e.clientX - originX) * follow, -limit, limit, 0);
    const dy = clamp((e.clientY - originY) * follow, -limit, limit, 0);
    xSpring.setTarget(dx);
    ySpring.setTarget(dy);
    schedule();
  };

  host.dataset.interactive = "true";
  host.addEventListener("pointerdown", onPointerDown, { passive: true });
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  host.addEventListener("pointerup", release, { passive: true });
  host.addEventListener("pointercancel", release, { passive: true });
  host.addEventListener("pointerleave", release, { passive: true });

  return () => {
    detachPressGuards();
    cancelAnimationFrame(rafId);
    rafId = 0;
    host.removeEventListener("pointerdown", onPointerDown);
    host.removeEventListener("pointermove", onPointerMove);
    host.removeEventListener("pointerup", release);
    host.removeEventListener("pointercancel", release);
    host.removeEventListener("pointerleave", release);
    delete host.dataset.pressed;
    delete host.dataset.interactive;
    host.style.removeProperty("--ui-press-scale");
    host.style.removeProperty("--ui-press-x");
    host.style.removeProperty("--ui-press-y");
  };
}

export * from "./optical.js";
export * from "./craft.js";
export * from "./qr.js";
export * from "./interaction.js";
export * from "./ux-primitives.js";
export * from "./high-craft.js";
export * from "./studio-3d.js";
export * from "./chart-primitives.js";
export * from "./kinetic.js";
