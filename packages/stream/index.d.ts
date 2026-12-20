export interface SseEvent {
  event: string;
  data: string;
  id?: string;
  retry?: number;
}
export interface SseOptions extends Omit<RequestInit, "body"> {
  fetcher?: typeof fetch;
  body?: unknown;
  lastEventId?: string;
  maxEventBytes?: number;
}
export function readSse(
  response: Response,
  options?: { signal?: AbortSignal; maxEventBytes?: number },
): AsyncGenerator<SseEvent>;
export function openSse(
  url: string,
  options?: SseOptions,
): AsyncGenerator<SseEvent>;
export type TaskLogLevel = "debug" | "info" | "warning" | "error" | "success";
export type TaskStatus =
  "idle" | "unknown" | "running" | "success" | "failed" | "cancelled";
export type TaskConnection =
  "idle" | "connecting" | "live" | "paused" | "disconnected";
export interface TaskLogEntry {
  id: string;
  time: string;
  level: TaskLogLevel;
  message: string;
}
export interface TaskLogSnapshot {
  runId: string;
  status: TaskStatus;
  connection: TaskConnection;
  entries: TaskLogEntry[];
  cursor: number;
  discarded: number;
  error: string;
  cancelling: boolean;
}
export interface TaskLogSession {
  start(body?: Record<string, unknown>): Promise<void>;
  resume(): Promise<void>;
  pause(): void;
  cancel(): Promise<void>;
  getSnapshot(): TaskLogSnapshot;
  destroy(): void;
}
export function createTaskLogSession(options: {
  fetcher?: typeof fetch;
  url: string;
  onChange: (state: TaskLogSnapshot) => void;
  headers?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  maxEntries?: number;
}): TaskLogSession;

export const AG_UI_EVENT_TYPES: Readonly<{
  RUN_STARTED: "RUN_STARTED";
  RUN_FINISHED: "RUN_FINISHED";
  RUN_ERROR: "RUN_ERROR";
  STEP_STARTED: "STEP_STARTED";
  STEP_FINISHED: "STEP_FINISHED";
  TEXT_MESSAGE_START: "TEXT_MESSAGE_START";
  TEXT_MESSAGE_CONTENT: "TEXT_MESSAGE_CONTENT";
  TEXT_MESSAGE_END: "TEXT_MESSAGE_END";
  TOOL_CALL_START: "TOOL_CALL_START";
  TOOL_CALL_ARGS: "TOOL_CALL_ARGS";
  TOOL_CALL_END: "TOOL_CALL_END";
  TOOL_CALL_RESULT: "TOOL_CALL_RESULT";
  STATE_SNAPSHOT: "STATE_SNAPSHOT";
  STATE_DELTA: "STATE_DELTA";
  ACTIVITY_SNAPSHOT: "ACTIVITY_SNAPSHOT";
  RAW: "RAW";
  CUSTOM: "CUSTOM";
}>;

export type AgUiEventType =
  (typeof AG_UI_EVENT_TYPES)[keyof typeof AG_UI_EVENT_TYPES];

export interface AgUiEvent extends Record<string, unknown> {
  type: AgUiEventType;
  sseId?: string;
}

export interface JsonPatchOperation {
  op: "add" | "replace" | "remove";
  path: string;
  value?: unknown;
}

export type AgUiRunStatus =
  | "idle"
  | "running"
  | "finished"
  | "error"
  | "unknown";

export type AgUiConnection = "idle" | "connecting" | "live" | "disconnected";

export interface AgUiMessage {
  id: string;
  role: string;
  content: string;
  streaming: boolean;
}

export interface AgUiToolCall {
  id: string;
  name: string;
  parentMessageId?: string;
  args: string;
  result?: string;
  status: "streaming" | "ready" | "completed";
}

export interface AgUiStep {
  name: string;
  status: "running" | "finished";
}

export interface AgUiSessionSnapshot {
  threadId: string;
  runId: string;
  status: AgUiRunStatus;
  connection: AgUiConnection;
  messages: AgUiMessage[];
  toolCalls: AgUiToolCall[];
  steps: AgUiStep[];
  state: Record<string, unknown>;
  activity: unknown;
  error: string;
}

export interface AgUiSession {
  run(input?: Record<string, unknown>): Promise<void>;
  abort(): void;
  reset(): void;
  getSnapshot(): AgUiSessionSnapshot;
  destroy(): void;
}

export function parseAgUiEvent(sseEvent: SseEvent): AgUiEvent;
export function openAgUiStream(
  url: string,
  options?: SseOptions,
): AsyncGenerator<AgUiEvent>;
export function applyJsonPatch<T = unknown>(
  baseState: T,
  operations?: readonly JsonPatchOperation[],
): T;
export function createAgUiSession(options: {
  url: string;
  onChange: (state: AgUiSessionSnapshot) => void;
  headers?: HeadersInit | (() => HeadersInit | Promise<HeadersInit>);
  fetcher?: typeof fetch;
  maxEventBytes?: number;
}): AgUiSession;

export interface StreamingMarkdownSplitResult {
  stable: string[];
  tail: string;
  repairedTail: string;
  repairedFull: string;
}

export function repairStreamingMarkdown(input: string): string;
export function splitStreamingMarkdownBlocks(
  input: string,
): StreamingMarkdownSplitResult;

export type GenerativeUiBlockType =
  | "stack"
  | "grid"
  | "panel"
  | "stat-strip"
  | "stat-card"
  | "spark-area"
  | "alert"
  | "badge"
  | "table"
  | "kv-list"
  | "text"
  | "code";

export interface GenerativeUiCatalogEntry {
  readonly allowsChildren: boolean;
  readonly allowedProps?: ReadonlyArray<string>;
}

export type GenerativeUiCatalog = Readonly<Record<string, GenerativeUiCatalogEntry>>;

export declare const DEFAULT_GENERATIVE_UI_CATALOG: Readonly<
  Record<GenerativeUiBlockType, GenerativeUiCatalogEntry>
>;

export interface GenerativeUiNode {
  id: string;
  type: GenerativeUiBlockType | string;
  props: Record<string, unknown>;
  children?: GenerativeUiNode[];
}

export interface GenerativeUiIssue {
  code: string;
  path: string;
  message: string;
}

export interface GenerativeUiValidationResult {
  ok: boolean;
  root: GenerativeUiNode | null;
  issues: GenerativeUiIssue[];
  nodeCount: number;
  strippedProps: number;
  partial: boolean;
}

export function repairPartialJson(raw: string): {
  text: string;
  repaired: boolean;
};

export function validateGenerativeUiSpec(
  rawSpec: unknown,
  options?: {
    catalog?: GenerativeUiCatalog;
    maxDepth?: number;
    maxNodes?: number;
    allowPartial?: boolean;
  },
): GenerativeUiValidationResult;
