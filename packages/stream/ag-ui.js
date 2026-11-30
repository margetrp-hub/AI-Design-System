import { openSse } from "./index.js";

/** Core AG-UI protocol event types (ag-ui-protocol/ag-ui). */
export const AG_UI_EVENT_TYPES = Object.freeze({
  RUN_STARTED: "RUN_STARTED",
  RUN_FINISHED: "RUN_FINISHED",
  RUN_ERROR: "RUN_ERROR",
  STEP_STARTED: "STEP_STARTED",
  STEP_FINISHED: "STEP_FINISHED",
  TEXT_MESSAGE_START: "TEXT_MESSAGE_START",
  TEXT_MESSAGE_CONTENT: "TEXT_MESSAGE_CONTENT",
  TEXT_MESSAGE_END: "TEXT_MESSAGE_END",
  TOOL_CALL_START: "TOOL_CALL_START",
  TOOL_CALL_ARGS: "TOOL_CALL_ARGS",
  TOOL_CALL_END: "TOOL_CALL_END",
  TOOL_CALL_RESULT: "TOOL_CALL_RESULT",
  STATE_SNAPSHOT: "STATE_SNAPSHOT",
  STATE_DELTA: "STATE_DELTA",
  ACTIVITY_SNAPSHOT: "ACTIVITY_SNAPSHOT",
  RAW: "RAW",
  CUSTOM: "CUSTOM",
});

const VALID_EVENT_TYPES = new Set(Object.values(AG_UI_EVENT_TYPES));
const FORBIDDEN_PATCH_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function cloneValue(value) {
  return value === undefined ? undefined : structuredClone(value);
}

function parseJsonPointer(pointer) {
  if (typeof pointer !== "string") {
    throw Error("Invalid JSON patch pointer");
  }
  if (pointer === "") return [];
  if (!pointer.startsWith("/")) {
    throw Error(`Invalid JSON patch pointer: ${pointer}`);
  }
  const segments = pointer
    .slice(1)
    .split("/")
    .map((segment) => segment.replaceAll("~1", "/").replaceAll("~0", "~"));
  for (const segment of segments) {
    if (FORBIDDEN_PATCH_KEYS.has(segment)) {
      throw Error("Unsafe JSON patch path");
    }
  }
  return segments;
}

function parseArrayIndex(segment, length, allowAppend = false) {
  if (allowAppend && segment === "-") return length;
  if (!/^(0|[1-9]\d*)$/.test(segment)) {
    throw Error(`Invalid array index in JSON patch: ${segment}`);
  }
  const index = Number(segment);
  const max = allowAppend ? length : length - 1;
  if (index < 0 || index > max) {
    throw Error(`Array index out of bounds in JSON patch: ${segment}`);
  }
  return index;
}

/**
 * Safely apply RFC 6902 basic patch operations (`add`, `replace`, `remove`)
 * on a deep clone without mutating `baseState`.
 */
export function applyJsonPatch(baseState, operations) {
  if (operations === undefined) return cloneValue(baseState);
  if (!Array.isArray(operations)) {
    throw Error("JSON patch operations must be an array");
  }
  let root = cloneValue(baseState ?? {});
  for (const operation of operations) {
    if (!operation || typeof operation !== "object") {
      throw Error("Invalid JSON patch operation");
    }
    const { op, path, value } = operation;
    if (!["add", "replace", "remove"].includes(op)) {
      throw Error(`Unsupported JSON patch op: ${String(op)}`);
    }
    const segments = parseJsonPointer(path);
    if (segments.length === 0) {
      if (op === "remove") {
        throw Error("Cannot remove root document in JSON patch");
      }
      root = cloneValue(value);
      continue;
    }

    let target = root;
    for (let i = 0; i < segments.length - 1; i += 1) {
      const key = segments[i];
      if (Array.isArray(target)) {
        const index = parseArrayIndex(key, target.length);
        target = target[index];
      } else if (target && typeof target === "object" && Object.hasOwn(target, key)) {
        target = target[key];
      } else {
        throw Error(`JSON patch path not found: ${path}`);
      }
    }

    const leaf = segments[segments.length - 1];
    if (Array.isArray(target)) {
      if (op === "add") {
        const index = parseArrayIndex(leaf, target.length, true);
        target.splice(index, 0, cloneValue(value));
      } else if (op === "replace") {
        const index = parseArrayIndex(leaf, target.length);
        target[index] = cloneValue(value);
      } else {
        const index = parseArrayIndex(leaf, target.length);
        target.splice(index, 1);
      }
      continue;
    }

    if (!target || typeof target !== "object") {
      throw Error(`JSON patch target is not a container: ${path}`);
    }
    if (op === "add") {
      target[leaf] = cloneValue(value);
    } else if (op === "replace") {
      if (!Object.hasOwn(target, leaf)) {
        throw Error(`JSON patch replace target missing: ${path}`);
      }
      target[leaf] = cloneValue(value);
    } else {
      if (!Object.hasOwn(target, leaf)) {
        throw Error(`JSON patch remove target missing: ${path}`);
      }
      delete target[leaf];
    }
  }
  return root;
}

/** Parse and validate one SSE frame into a typed AG-UI event payload. */
export function parseAgUiEvent(sseEvent) {
  if (!sseEvent || typeof sseEvent.data !== "string") {
    throw Error("Invalid AG-UI SSE event");
  }
  let payload;
  try {
    payload = JSON.parse(sseEvent.data);
  } catch {
    throw Error("Invalid AG-UI JSON payload");
  }
  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload) ||
    typeof payload.type !== "string" ||
    !VALID_EVENT_TYPES.has(payload.type)
  ) {
    throw Error(`Unsupported AG-UI event type: ${String(payload?.type)}`);
  }
  return sseEvent.id !== undefined ? { ...payload, sseId: sseEvent.id } : payload;
}

/** Stream parsed AG-UI events over Fetch SSE. */
export async function* openAgUiStream(url, options = {}) {
  for await (const event of openSse(url, options)) {
    yield parseAgUiEvent(event);
  }
}

function createEmptyState() {
  return {
    threadId: "",
    runId: "",
    status: "idle",
    connection: "idle",
    messages: [],
    toolCalls: [],
    steps: [],
    state: {},
    activity: undefined,
    error: "",
  };
}

function snapshotOf(state) {
  return {
    ...state,
    messages: state.messages.map((item) => ({ ...item })),
    toolCalls: state.toolCalls.map((item) => ({ ...item })),
    steps: state.steps.map((item) => ({ ...item })),
    state: cloneValue(state.state),
    activity: cloneValue(state.activity),
  };
}

/**
 * Stateful AG-UI SSE session client.
 * Never retries POST runs automatically and distinguishes connection state from terminal run status.
 */
export function createAgUiSession({
  url,
  onChange,
  headers,
  fetcher = fetch,
  maxEventBytes,
}) {
  let state = createEmptyState();
  let controller;
  let disposed = false;
  let generation = 0;

  const publish = (patch) => {
    state = { ...state, ...patch };
    if (!disposed) onChange(snapshotOf(state));
  };

  const resolveHeaders = async () =>
    typeof headers === "function" ? await headers() : headers;

  function reduceEvent(event) {
    switch (event.type) {
      case AG_UI_EVENT_TYPES.RUN_STARTED: {
        return {
          patch: {
            threadId: typeof event.threadId === "string" ? event.threadId : state.threadId,
            runId: typeof event.runId === "string" ? event.runId : state.runId,
            status: "running",
            connection: "live",
            error: "",
          },
          terminal: false,
        };
      }
      case AG_UI_EVENT_TYPES.RUN_FINISHED: {
        return {
          patch: {
            threadId: typeof event.threadId === "string" ? event.threadId : state.threadId,
            runId: typeof event.runId === "string" ? event.runId : state.runId,
            status: "finished",
            connection: "live",
          },
          terminal: true,
        };
      }
      case AG_UI_EVENT_TYPES.RUN_ERROR: {
        return {
          patch: {
            status: "error",
            connection: "live",
            error: typeof event.message === "string" && event.message ? event.message : "Agent run failed",
          },
          terminal: true,
        };
      }
      case AG_UI_EVENT_TYPES.STEP_STARTED:
      case AG_UI_EVENT_TYPES.STEP_FINISHED: {
        const name = typeof event.stepName === "string" ? event.stepName : "";
        if (!name) return { patch: { connection: "live" }, terminal: false };
        const nextStatus = event.type === AG_UI_EVENT_TYPES.STEP_STARTED ? "running" : "finished";
        const idx = state.steps.findIndex((step) => step.name === name);
        const steps = state.steps.map((step) => ({ ...step }));
        if (idx >= 0) steps[idx].status = nextStatus;
        else steps.push({ name, status: nextStatus });
        return { patch: { steps, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TEXT_MESSAGE_START: {
        const id = String(event.messageId ?? "");
        if (!id) throw Error("TEXT_MESSAGE_START missing messageId");
        const role = typeof event.role === "string" ? event.role : "assistant";
        const messages = state.messages.map((item) => ({ ...item }));
        const existing = messages.find((item) => item.id === id);
        if (existing) {
          existing.role = role;
          existing.streaming = true;
        } else {
          messages.push({ id, role, content: "", streaming: true });
        }
        return { patch: { messages, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TEXT_MESSAGE_CONTENT: {
        const id = String(event.messageId ?? "");
        const delta = typeof event.delta === "string" ? event.delta : "";
        const messages = state.messages.map((item) => ({ ...item }));
        let target = messages.find((item) => item.id === id);
        if (!target) {
          target = { id, role: "assistant", content: "", streaming: true };
          messages.push(target);
        }
        target.content += delta;
        return { patch: { messages, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TEXT_MESSAGE_END: {
        const id = String(event.messageId ?? "");
        const messages = state.messages.map((item) =>
          item.id === id ? { ...item, streaming: false } : { ...item },
        );
        return { patch: { messages, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TOOL_CALL_START: {
        const id = String(event.toolCallId ?? "");
        if (!id) throw Error("TOOL_CALL_START missing toolCallId");
        const name = typeof event.toolCallName === "string" ? event.toolCallName : "";
        const parentMessageId =
          typeof event.parentMessageId === "string" ? event.parentMessageId : undefined;
        const toolCalls = state.toolCalls.map((item) => ({ ...item }));
        const existing = toolCalls.find((item) => item.id === id);
        if (existing) {
          existing.name = name || existing.name;
          if (parentMessageId) existing.parentMessageId = parentMessageId;
          existing.status = "streaming";
        } else {
          toolCalls.push({
            id,
            name,
            ...(parentMessageId ? { parentMessageId } : {}),
            args: "",
            status: "streaming",
          });
        }
        return { patch: { toolCalls, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TOOL_CALL_ARGS: {
        const id = String(event.toolCallId ?? "");
        const delta = typeof event.delta === "string" ? event.delta : "";
        const toolCalls = state.toolCalls.map((item) => ({ ...item }));
        const target = toolCalls.find((item) => item.id === id);
        if (target) target.args += delta;
        return { patch: { toolCalls, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TOOL_CALL_END: {
        const id = String(event.toolCallId ?? "");
        const toolCalls = state.toolCalls.map((item) =>
          item.id === id
            ? { ...item, status: item.status === "completed" ? "completed" : "ready" }
            : { ...item },
        );
        return { patch: { toolCalls, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.TOOL_CALL_RESULT: {
        const id = String(event.toolCallId ?? "");
        const result = typeof event.content === "string" ? event.content : JSON.stringify(event.content ?? "");
        const toolCalls = state.toolCalls.map((item) =>
          item.id === id ? { ...item, result, status: "completed" } : { ...item },
        );
        return { patch: { toolCalls, connection: "live" }, terminal: false };
      }
      case AG_UI_EVENT_TYPES.STATE_SNAPSHOT: {
        return {
          patch: {
            state: cloneValue(event.snapshot ?? {}),
            connection: "live",
          },
          terminal: false,
        };
      }
      case AG_UI_EVENT_TYPES.STATE_DELTA: {
        return {
          patch: {
            state: applyJsonPatch(state.state, event.delta),
            connection: "live",
          },
          terminal: false,
        };
      }
      case AG_UI_EVENT_TYPES.ACTIVITY_SNAPSHOT: {
        return {
          patch: {
            activity: cloneValue(event.content ?? event),
            connection: "live",
          },
          terminal: false,
        };
      }
      case AG_UI_EVENT_TYPES.RAW:
      case AG_UI_EVENT_TYPES.CUSTOM:
      default:
        return { patch: { connection: "live" }, terminal: false };
    }
  }

  async function run(input = {}) {
    if (disposed || controller || state.status === "running") return;
    const nextThreadId =
      typeof input.threadId === "string" && input.threadId
        ? input.threadId
        : state.threadId || crypto.randomUUID();
    const nextRunId =
      typeof input.runId === "string" && input.runId
        ? input.runId
        : crypto.randomUUID();
    const sameThread = !state.threadId || state.threadId === nextThreadId;
    const baseReset = sameThread
      ? {}
      : { messages: [], toolCalls: [], steps: [], state: {}, activity: undefined };
    const current = new AbortController();
    const token = ++generation;
    controller = current;
    let terminal = false;

    publish({
      ...baseReset,
      threadId: nextThreadId,
      runId: nextRunId,
      status: "running",
      connection: "connecting",
      error: "",
    });

    try {
      const payload = {
        ...input,
        threadId: nextThreadId,
        runId: nextRunId,
      };
      for await (const event of openAgUiStream(url, {
        fetcher,
        headers: await resolveHeaders(),
        body: payload,
        maxEventBytes,
        signal: current.signal,
      })) {
        if (token !== generation || disposed) return;
        const reduced = reduceEvent(event);
        if (reduced.terminal) terminal = true;
        publish(reduced.patch);
      }
      if (token === generation && !disposed) {
        if (terminal) {
          publish({ connection: "idle" });
        } else {
          publish({
            connection: "disconnected",
            status: "unknown",
            error: "连接结束，运行终态尚未确认。请核对服务端状态。",
          });
        }
      }
    } catch (error) {
      if (token === generation && !disposed && !current.signal.aborted) {
        publish({
          connection: "disconnected",
          status: terminal ? state.status : "unknown",
          error: error.message,
        });
      }
    } finally {
      if (controller === current) controller = undefined;
    }
  }

  function abort() {
    if (!controller) return;
    ++generation;
    controller.abort();
    controller = undefined;
    publish({
      connection: "disconnected",
      status: state.status === "running" ? "unknown" : state.status,
      error: state.status === "running" ? "已中止本地接收；请核对服务端运行状态。" : state.error,
    });
  }

  function reset() {
    ++generation;
    controller?.abort();
    controller = undefined;
    state = createEmptyState();
    if (!disposed) onChange(snapshotOf(state));
  }

  return {
    run,
    abort,
    reset,
    getSnapshot: () => snapshotOf(state),
    destroy() {
      disposed = true;
      ++generation;
      controller?.abort();
      controller = undefined;
    },
  };
}
