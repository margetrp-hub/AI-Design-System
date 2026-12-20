import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import {
  readSse,
  createTaskLogSession,
  AG_UI_EVENT_TYPES,
  parseAgUiEvent,
  applyJsonPatch,
  createAgUiSession,
  repairStreamingMarkdown,
  splitStreamingMarkdownBlocks,
  DEFAULT_GENERATIVE_UI_CATALOG,
  repairPartialJson,
  validateGenerativeUiSpec,
} from "../packages/stream/index.js";
import { createTaskDemo } from "../server/task-demo.mjs";

function response(text, chunkSize = 1) {
  const bytes = new TextEncoder().encode(text);
  return new Response(
    new ReadableStream({
      start(controller) {
        for (let i = 0; i < bytes.length; i += chunkSize)
          controller.enqueue(bytes.slice(i, i + chunkSize));
        controller.close();
      },
    }),
    { headers: { "Content-Type": "text/event-stream; charset=utf-8" } },
  );
}
async function all(stream) {
  const list = [];
  for await (const event of stream) list.push(event);
  return list;
}
test("SSE fragmented UTF-8, CRLF, comments, multiple data lines and persistent event ID", async () => {
  const events = await all(
    readSse(
      response(
        ": heartbeat\r\nid: 12\r\nevent: delta\r\ndata: 中文💡\r\ndata: 第二行\r\nretry: 100\r\n\r\ndata: next\r\n\r\nid:\n\ndata: reset\n\n",
      ),
    ),
  );
  assert.deepEqual(events, [
    { event: "delta", id: "12", retry: 100, data: "中文💡\n第二行" },
    { event: "message", id: "12", data: "next" },
    { event: "message", id: "", data: "reset" },
  ]);
});
test("EOF does not dispatch an incomplete event; size, HTTP and MIME failures are observable", async () => {
  assert.deepEqual(await all(readSse(response("data: unfinished"))), []);
  await assert.rejects(
    all(readSse(response("data: " + "x".repeat(50)), { maxEventBytes: 20 })),
    /size limit/,
  );
  await assert.rejects(
    all(readSse(new Response("failed", { status: 503 }))),
    /HTTP 503/,
  );
  await assert.rejects(
    all(readSse(new Response("not SSE"))),
    /text\/event-stream/,
  );
});
test("abort cancels pending reader and consumer return disposes the stream", async () => {
  let cancelled = 0;
  const controller = new AbortController(),
    stream = new Response(
      new ReadableStream({
        cancel() {
          cancelled++;
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    );
  const pending = readSse(stream, { signal: controller.signal }).next();
  controller.abort();
  await assert.rejects(pending, /abort/i);
  assert.equal(cancelled, 1);
  let returned = false;
  const reader = readSse(
    new Response(
      new ReadableStream({
        start(c) {
          c.enqueue(new TextEncoder().encode("data: first\n\n"));
        },
        cancel() {
          returned = true;
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    ),
  );
  await reader.next();
  await reader.return();
  assert.equal(returned, true);
});
test("real task SSE: completion, interruption replay, failure retry, cancel receipt and paused reception", async (t) => {
  const demo = createTaskDemo({ delay: 8 });
  let rejectCancel = false;
  const server = createServer((req, res) => {
    if (rejectCancel && req.url.endsWith("/cancel")) {
      res.writeHead(503);
      res.end();
      return;
    }
    void demo.handler(req, res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  t.after(() => {
    demo.dispose();
    server.closeAllConnections();
    server.close();
  });
  let snapshot, action;
  const session = createTaskLogSession({
    url,
    onChange: (state) => {
      snapshot = state;
      action?.(state);
    },
  });
  t.after(() => session.destroy());
  await session.start();
  assert.equal(snapshot.status, "success");
  assert.equal(snapshot.connection, "idle");
  assert.ok(snapshot.entries.length > 10);
  const count = snapshot.entries.length,
    old = snapshot.runId;
  await session.start({ fault: "disconnect" });
  assert.equal(snapshot.connection, "disconnected");
  assert.equal(snapshot.status, "running");
  const interrupted = snapshot.runId;
  await session.resume();
  assert.equal(snapshot.runId, interrupted);
  assert.equal(snapshot.status, "success");
  assert.equal(snapshot.entries.length, count);
  assert.equal(new Set(snapshot.entries.map((e) => e.id)).size, count);
  await session.resume();
  assert.equal(snapshot.connection, "idle");
  assert.equal(snapshot.entries.length, count);
  await session.start({ fault: "failure" });
  assert.equal(snapshot.status, "failed");
  assert.ok(snapshot.entries.some((e) => e.level === "error"));
  await session.start();
  assert.equal(snapshot.status, "success");
  assert.notEqual(snapshot.runId, old);
  let cancelPromise;
  action = (state) => {
    if (state.entries.length >= 5 && !cancelPromise)
      cancelPromise = session.cancel();
  };
  await session.start();
  await cancelPromise;
  assert.equal(snapshot.status, "cancelled");
  assert.ok(snapshot.entries.some((e) => e.message.includes("服务端已取消")));
  action = (state) => {
    if (state.entries.length === 5) {
      action = undefined;
      session.pause();
    }
  };
  await session.start();
  assert.equal(snapshot.connection, "paused");
  assert.equal(snapshot.status, "running");
  const pausedCursor = snapshot.cursor;
  await session.resume();
  assert.equal(snapshot.status, "success");
  assert.ok(snapshot.cursor > pausedCursor);
  let rejected = false;
  rejectCancel = true;
  action = (state) => {
    if (state.entries.length === 5 && !rejected) {
      rejected = true;
      void session.cancel();
    }
  };
  await session.start();
  assert.equal(snapshot.status, "success");
  assert.match(snapshot.error, /取消未确认/);
  rejectCancel = false;
});

test("AG-UI event stream reduces lifecycle, messages, tool calls, activity and state patches", async () => {
  const frames = [
    { type: AG_UI_EVENT_TYPES.RUN_STARTED, threadId: "t-1", runId: "r-1" },
    { type: AG_UI_EVENT_TYPES.STEP_STARTED, stepName: "plan" },
    { type: AG_UI_EVENT_TYPES.TEXT_MESSAGE_START, messageId: "m-1", role: "assistant" },
    { type: AG_UI_EVENT_TYPES.TEXT_MESSAGE_CONTENT, messageId: "m-1", delta: "正在" },
    { type: AG_UI_EVENT_TYPES.TEXT_MESSAGE_CONTENT, messageId: "m-1", delta: "核对" },
    { type: AG_UI_EVENT_TYPES.TEXT_MESSAGE_END, messageId: "m-1" },
    { type: AG_UI_EVENT_TYPES.TOOL_CALL_START, toolCallId: "tc-1", toolCallName: "queryMetrics", parentMessageId: "m-1" },
    { type: AG_UI_EVENT_TYPES.TOOL_CALL_ARGS, toolCallId: "tc-1", delta: '{"host":' },
    { type: AG_UI_EVENT_TYPES.TOOL_CALL_ARGS, toolCallId: "tc-1", delta: '"sg"}' },
    { type: AG_UI_EVENT_TYPES.TOOL_CALL_END, toolCallId: "tc-1" },
    { type: AG_UI_EVENT_TYPES.TOOL_CALL_RESULT, toolCallId: "tc-1", content: "ok" },
    { type: AG_UI_EVENT_TYPES.STATE_SNAPSHOT, snapshot: { count: 1, items: ["a"] } },
    {
      type: AG_UI_EVENT_TYPES.STATE_DELTA,
      delta: [
        { op: "replace", path: "/count", value: 2 },
        { op: "add", path: "/items/-", value: "b" },
      ],
    },
    { type: AG_UI_EVENT_TYPES.ACTIVITY_SNAPSHOT, content: { phase: "verifying" } },
    { type: AG_UI_EVENT_TYPES.STEP_FINISHED, stepName: "plan" },
    { type: AG_UI_EVENT_TYPES.RUN_FINISHED, threadId: "t-1", runId: "r-1" },
  ]
    .map((item, idx) => `id: ${idx + 1}\ndata: ${JSON.stringify(item)}\n\n`)
    .join("");

  let latest;
  const session = createAgUiSession({
    url: "https://example.test/ag-ui",
    fetcher: async () => response(frames, 7),
    onChange: (snap) => {
      latest = snap;
    },
  });

  await session.run({ threadId: "t-1", runId: "r-1" });
  assert.equal(latest.status, "finished");
  assert.equal(latest.connection, "idle");
  assert.equal(latest.threadId, "t-1");
  assert.equal(latest.runId, "r-1");
  assert.deepEqual(latest.steps, [{ name: "plan", status: "finished" }]);
  assert.deepEqual(latest.messages, [
    { id: "m-1", role: "assistant", content: "正在核对", streaming: false },
  ]);
  assert.deepEqual(latest.toolCalls, [
    {
      id: "tc-1",
      name: "queryMetrics",
      parentMessageId: "m-1",
      args: '{"host":"sg"}',
      result: "ok",
      status: "completed",
    },
  ]);
  assert.deepEqual(latest.state, { count: 2, items: ["a", "b"] });
  assert.deepEqual(latest.activity, { phase: "verifying" });
});

test("AG-UI marks premature EOF without terminal event as unknown and handles RUN_ERROR / abort", async () => {
  let latest;
  const premature = createAgUiSession({
    url: "https://example.test/ag-ui",
    fetcher: async () =>
      response(
        `data: ${JSON.stringify({ type: AG_UI_EVENT_TYPES.RUN_STARTED, threadId: "t-2", runId: "r-2" })}\n\n`,
      ),
    onChange: (snap) => {
      latest = snap;
    },
  });
  await premature.run({ threadId: "t-2", runId: "r-2" });
  assert.equal(latest.status, "unknown");
  assert.equal(latest.connection, "disconnected");
  assert.match(latest.error, /终态尚未确认/);

  const errored = createAgUiSession({
    url: "https://example.test/ag-ui",
    fetcher: async () =>
      response(
        `data: ${JSON.stringify({ type: AG_UI_EVENT_TYPES.RUN_STARTED, threadId: "t-3", runId: "r-3" })}\n\n` +
          `data: ${JSON.stringify({ type: AG_UI_EVENT_TYPES.RUN_ERROR, message: "Backend failed" })}\n\n`,
      ),
    onChange: (snap) => {
      latest = snap;
    },
  });
  await errored.run({ threadId: "t-3", runId: "r-3" });
  assert.equal(latest.status, "error");
  assert.equal(latest.connection, "idle");
  assert.equal(latest.error, "Backend failed");

  const abortedSession = createAgUiSession({
    url: "https://example.test/ag-ui",
    fetcher: async (_url, init) =>
      new Response(
        new ReadableStream({
          start(c) {
            c.enqueue(
              new TextEncoder().encode(
                `data: ${JSON.stringify({ type: AG_UI_EVENT_TYPES.RUN_STARTED, threadId: "t-4", runId: "r-4" })}\n\n`,
              ),
            );
          },
          cancel() {},
        }),
        { headers: { "Content-Type": "text/event-stream" } },
      ),
    onChange: (snap) => {
      latest = snap;
    },
  });
  const pending = abortedSession.run({ threadId: "t-4", runId: "r-4" });
  await new Promise((r) => setTimeout(r, 20));
  abortedSession.abort();
  await pending;
  assert.equal(latest.connection, "disconnected");
  assert.equal(latest.status, "unknown");
});

test("AG-UI applyJsonPatch clones safely, supports add/replace/remove, and rejects unsafe paths", () => {
  const original = { a: 1, nested: { list: ["x", "y"] } };
  const patched = applyJsonPatch(original, [
    { op: "add", path: "/nested/flag", value: true },
    { op: "replace", path: "/nested/list/1", value: "z" },
    { op: "remove", path: "/a" },
  ]);
  assert.deepEqual(original, { a: 1, nested: { list: ["x", "y"] } });
  assert.deepEqual(patched, { nested: { list: ["x", "z"], flag: true } });

  assert.throws(
    () => applyJsonPatch({}, [{ op: "add", path: "/__proto__/polluted", value: true }]),
    /Unsafe JSON patch path/,
  );
  assert.throws(
    () => applyJsonPatch({}, [{ op: "add", path: "/constructor/prototype/x", value: 1 }]),
    /Unsafe JSON patch path/,
  );
  assert.throws(
    () => parseAgUiEvent({ event: "message", data: '{"type":"UNKNOWN_EVENT"}' }),
    /Unsupported AG-UI event type/,
  );
});

test("Streamdown-style streaming Markdown repair closes unterminated fences, emphasis, links and splits stable blocks", () => {
  assert.equal(repairStreamingMarkdown("Hello **bold and *italic"), "Hello **bold and *italic***");
  assert.equal(repairStreamingMarkdown("Inline `code"), "Inline `code`");
  assert.equal(repairStreamingMarkdown("Read [OHLao Docs](https://craft.ohlao"), "Read OHLao Docs");
  assert.equal(repairStreamingMarkdown("Before ![hero](https://cdn.example/img"), "Before ");
  // Currency "$100" must NOT be falsely closed as inline LaTeX math
  assert.equal(repairStreamingMarkdown("Total cost is $100 today"), "Total cost is $100 today");
  assert.equal(repairStreamingMarkdown("Formula $\\alpha + \\beta"), "Formula $\\alpha + \\beta$");
  // Unterminated code fence closes cleanly without mutating code inside
  assert.equal(
    repairStreamingMarkdown("```ts\nconst x = '**raw';"),
    "```ts\nconst x = '**raw';\n```",
  );
  // Stable block splitting preserves multi-line code fences containing blank lines
  const split = splitStreamingMarkdownBlocks(
    "# Title\n\n```js\nconst a = 1;\n\nconst b = 2;\n```\n\nStreaming **active",
  );
  assert.equal(split.stable.length, 2);
  assert.match(split.stable[1], /const b = 2;/);
  assert.equal(split.tail, "Streaming **active");
  assert.equal(split.repairedTail, "Streaming **active**");
});

test("json-render style Generative UI validator enforces allowlist, sanitizes XSS props, and recovers partial JSON", () => {
  assert.ok("stat-strip" in DEFAULT_GENERATIVE_UI_CATALOG);
  assert.ok("spark-area" in DEFAULT_GENERATIVE_UI_CATALOG);

  const partialStr = '{"type":"stack","props":{"gap":12},"children":[{"type":"stat-card","props":{"label":"Revenue","value":"$42k"';
  const recovered = repairPartialJson(partialStr);
  assert.equal(recovered.repaired, true);
  const partialRes = validateGenerativeUiSpec(partialStr);
  assert.equal(partialRes.ok, true);
  assert.equal(partialRes.partial, true);
  assert.equal(partialRes.root.type, "stack");
  assert.equal(partialRes.root.children[0].props.value, "$42k");

  // Security sanitization: unknown block dropped, onClick & dangerouslySetInnerHTML & javascript: stripped
  const unsafeRes = validateGenerativeUiSpec({
    type: "panel",
    props: {
      title: "Metrics",
      onClick: "alert(1)",
      dangerouslySetInnerHTML: { __html: "<script>" },
      description: "javascript:alert(1)",
      unknownProp: "drop-me",
    },
    children: [
      { type: "script-inject", props: {} },
      { type: "badge", props: { label: "Verified", tone: "success" } },
    ],
  });
  assert.equal(unsafeRes.ok, true);
  assert.equal(unsafeRes.root.props.title, "Metrics");
  assert.equal(unsafeRes.root.props.onClick, undefined);
  assert.equal(unsafeRes.root.props.description, undefined);
  assert.equal(unsafeRes.root.children.length, 1);
  assert.equal(unsafeRes.root.children[0].type, "badge");
  assert.ok(unsafeRes.strippedProps >= 4);
  assert.ok(unsafeRes.issues.some((i) => i.code === "disallowed-type"));
});
