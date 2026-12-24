import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mcpScript = path.join(root, "scripts", "mcp-server.mjs");
const rootPkgVersion = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;

function createMcpClient(frameMode = "ndjson") {
  const child = spawn(process.execPath, [mcpScript], {
    cwd: root,
    stdio: ["pipe", "pipe", "pipe"],
  });

  let stdoutBuf = Buffer.alloc(0);
  let stderrText = "";
  const pending = new Map();
  let nextId = 1;

  child.stderr.on("data", (chunk) => {
    stderrText += chunk.toString("utf8");
  });

  const handleParsed = (msg) => {
    if (msg && Object.hasOwn(msg, "id") && pending.has(msg.id)) {
      const { resolve } = pending.get(msg.id);
      pending.delete(msg.id);
      resolve(msg);
    }
  };

  child.stdout.on("data", (chunk) => {
    stdoutBuf = Buffer.concat([stdoutBuf, chunk]);
    while (stdoutBuf.length > 0) {
      let lead = 0;
      while (lead < stdoutBuf.length && (stdoutBuf[lead] === 0x0d || stdoutBuf[lead] === 0x0a)) {
        lead += 1;
      }
      if (lead > 0) stdoutBuf = stdoutBuf.subarray(lead);
      if (stdoutBuf.length === 0) break;

      const head = stdoutBuf.subarray(0, Math.min(stdoutBuf.length, 64)).toString("latin1");
      if (/^Content-Length\s*:/i.test(head)) {
        const crlfIdx = stdoutBuf.indexOf("\r\n\r\n");
        if (crlfIdx === -1) break;
        const header = stdoutBuf.subarray(0, crlfIdx).toString("latin1");
        const lenMatch = header.match(/content-length\s*:\s*(\d+)/i);
        assert.ok(lenMatch, `Missing Content-Length in header: ${header}`);
        const byteLen = Number.parseInt(lenMatch[1], 10);
        const bodyStart = crlfIdx + 4;
        if (stdoutBuf.length < bodyStart + byteLen) break;
        const body = stdoutBuf.subarray(bodyStart, bodyStart + byteLen).toString("utf8");
        stdoutBuf = stdoutBuf.subarray(bodyStart + byteLen);
        handleParsed(JSON.parse(body));
      } else {
        const nlIdx = stdoutBuf.indexOf(0x0a);
        if (nlIdx === -1) break;
        const line = stdoutBuf.subarray(0, nlIdx).toString("utf8").replace(/\r$/, "");
        stdoutBuf = stdoutBuf.subarray(nlIdx + 1);
        if (!line.trim()) continue;
        handleParsed(JSON.parse(line));
      }
    }
  });

  function sendRaw(obj) {
    const json = JSON.stringify(obj);
    if (frameMode === "content-length") {
      const len = Buffer.byteLength(json, "utf8");
      child.stdin.write(`Content-Length: ${len}\r\n\r\n${json}`, "utf8");
    } else {
      child.stdin.write(`${json}\n`, "utf8");
    }
  }

  function request(method, params = undefined) {
    const id = nextId++;
    const payload = { jsonrpc: "2.0", id, method, ...(params !== undefined ? { params } : {}) };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`MCP timeout waiting for ${method} (id=${id}). stderr=${stderrText}`));
      }, 25000);
      pending.set(id, {
        resolve: (msg) => {
          clearTimeout(timer);
          resolve(msg);
        },
      });
      sendRaw(payload);
    });
  }

  function notify(method, params = undefined) {
    sendRaw({ jsonrpc: "2.0", method, ...(params !== undefined ? { params } : {}) });
  }

  async function close() {
    child.stdin.end();
    await new Promise((resolve) => child.once("close", resolve));
  }

  return { request, notify, close, getStderr: () => stderrText };
}

test("package.json exposes ui:mcp script without altering version or dependencies", () => {
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.version, rootPkgVersion);
  assert.equal(pkg.scripts["ui:mcp"], "node scripts/mcp-server.mjs");
});

test("MCP server handles NDJSON handshake, 9 tools, 3 resources, 2 prompts, and ui optimize --fix", async () => {
  const client = createMcpClient("ndjson");
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), "ohlao-mcp-opt-"));
  try {
    const init = await client.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "node-test", version: "1.0.0" },
    });
    assert.equal(init.result.protocolVersion, "2024-11-05");
    assert.equal(init.result.serverInfo.name, "ohlao-craft-ui-mcp");
    assert.equal(init.result.serverInfo.version, rootPkgVersion);
    assert.ok(init.result.capabilities.tools);
    assert.ok(init.result.capabilities.resources);
    assert.ok(init.result.capabilities.prompts);

    client.notify("notifications/initialized");

    const ping = await client.request("ping");
    assert.deepEqual(ping.result, {});

    const toolsList = await client.request("tools/list");
    const toolNames = toolsList.result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      "design_doctor",
      "design_find",
      "design_show",
      "design_list",
      "design_brief",
      "design_prompt",
      "design_audit",
      "design_optimize",
      "design_tokens",
    ]);

    const resList = await client.request("resources/list");
    assert.deepEqual(
      resList.result.resources.map((r) => r.uri),
      ["design://manifest", "design://tokens/dtcg", "design://contract"],
    );

    const promptsList = await client.request("prompts/list");
    assert.deepEqual(
      promptsList.result.prompts.map((p) => p.name),
      ["design_build_page", "design_review_page"],
    );

    // Tools: design_doctor
    const doctorRes = await client.request("tools/call", { name: "design_doctor", arguments: {} });
    assert.equal(doctorRes.result.isError, false);
    assert.equal(doctorRes.result.structuredContent.state, "ready");
    assert.equal(doctorRes.result.structuredContent.components, 561);
    assert.deepEqual(
      doctorRes.result.structuredContent.priorityHierarchy.curatedMainThemes.map((t) => t.pack),
      ["paper", "liquid", "frost-gold", "ink"],
    );
    assert.equal(doctorRes.result.structuredContent.priorityHierarchy.tiers[0].components.length, 30);

    // Tools: design_find
    const findRes = await client.request("tools/call", {
      name: "design_find",
      arguments: { framework: "react", query: "data table" },
    });
    assert.equal(findRes.result.isError, false);
    assert.ok(findRes.result.structuredContent.items.some((i) => i.name === "UiDataTable"));

    const motionFindRes = await client.request("tools/call", {
      name: "design_find",
      arguments: { framework: "react", query: "libraries.dev thinking-orbs" },
    });
    assert.equal(motionFindRes.result.isError, false);
    assert.ok(motionFindRes.result.structuredContent.items.some((i) => i.name === "UiPresenceOrb"));

    for (const [fw, query, expectedNames] of [
      ["vue", "撤销", ["UiToastProvider"]],
      ["react", "undo", ["UiToastProvider"]],
      ["react", "键盘指令", ["UiCommand", "UiShortcutKey"]],
      ["vue", "渐进披露", ["UiDrawer", "UiPopover", "UiAccordion"]],
      ["react", "空状态", ["UiEmptyState", "UiAsyncState"]],
    ]) {
      const intentRes = await client.request("tools/call", {
        name: "design_find",
        arguments: { framework: fw, query },
      });
      assert.equal(intentRes.result.isError, false);
      const hitNames = intentRes.result.structuredContent.items.map((i) => i.name);
      for (const expected of expectedNames) {
        assert.ok(hitNames.includes(expected), `MCP design_find(${fw}, ${query}) missing ${expected}`);
      }
    }

    // Tools: design_show
    const showRes = await client.request("tools/call", {
      name: "design_show",
      arguments: { framework: "vue", query: "UiTaskLog" },
    });
    assert.equal(showRes.result.isError, false);
    assert.equal(showRes.result.structuredContent.item.id, "vue:UiTaskLog");
    assert.match(showRes.result.structuredContent.markdown, /^# UiTaskLog/);

    const showMdToolRes = await client.request("tools/call", {
      name: "design_show",
      arguments: { framework: "react", query: "UiButton", markdown: true },
    });
    assert.equal(showMdToolRes.result.isError, false);
    assert.match(showMdToolRes.result.content[0].text, /^# UiButton \(`react:UiButton`\)/);
    assert.match(showMdToolRes.result.content[0].text, /## Accessibility, Keyboard & Reduced Motion Contract/);

    // Tools: design_list
    const listRes = await client.request("tools/call", {
      name: "design_list",
      arguments: { framework: "react", layer: "ai" },
    });
    assert.equal(listRes.result.isError, false);
    assert.ok(listRes.result.structuredContent.items.length > 0);
    assert.ok(listRes.result.structuredContent.items.every((i) => i.layer === "ai" && i.tier === "tier2"));
    assert.ok(listRes.result.structuredContent.recommendedSummary);
    assert.equal(listRes.result.structuredContent.recommendedSummary.curatedMainThemes.length, 4);

    // Tools: design_brief
    const briefRes = await client.request("tools/call", {
      name: "design_brief",
      arguments: { framework: "vue", page: "admin", design: "geist", raw: true },
    });
    assert.equal(briefRes.result.isError, false);
    assert.ok(briefRes.result.content[0].text.includes(`# DESIGN.md · ADMIN 设计简报（vue · geist · v${rootPkgVersion}）`));
    assert.equal(briefRes.result.structuredContent.interactionStandards.length, 9);
    assert.match(briefRes.result.content[0].text, /九大交互与反说明文标准契约/);

    // Tools: design_prompt
    const promptRes = await client.request("tools/call", {
      name: "design_prompt",
      arguments: { framework: "react", query: "UiPopconfirm", raw: true },
    });
    assert.equal(promptRes.result.isError, false);
    assert.match(promptRes.result.content[0].text, /import \{ UiPopconfirm \} from '@ai-design-system\/react\/core'/);

    // Tools: design_tokens
    const tokensRes = await client.request("tools/call", {
      name: "design_tokens",
      arguments: {
        skin: "workspace",
        mode: "dark",
        palette: "mineral",
        design: "glass",
        font: "manrope",
        motion: "crisp",
        scale: 1.1,
        viewportWidth: 375,
      },
    });
    assert.equal(tokensRes.result.isError, false);
    const tokData = tokensRes.result.structuredContent;
    assert.equal(tokData.state, "resolved");
    assert.ok(tokData.tokens.accent);
    assert.ok(tokData.cssVars["--ui-accent"]);
    assert.ok(tokData.native.radii.panel >= 0);
    assert.equal(tokData.chartPalette.series.length, 6);
    assert.ok(tokData.colorRecipes.workbench);
    assert.equal(tokData.breakpoints.xs, 360);
    assert.equal(tokData.containers.compact, "320px");
    assert.equal(tokData.viewportProfile.tier, "xs");
    assert.equal(tokData.viewportProfile.columns, 1);

    const googleTokensRes = await client.request("tools/call", {
      name: "design_tokens",
      arguments: { skin: "workspace", mode: "light", palette: "google", design: "material" },
    });
    assert.equal(googleTokensRes.result.isError, false);
    assert.equal(googleTokensRes.result.structuredContent.tokens.accent, "#0b57d0");

    for (const [palette, design] of [
      ["ios", "ios"],
      ["pop", "brutal"],
      ["nexus", "nexus"],
      ["bento", "bento"],
      ["obsidian", "obsidian"],
      ["liquid-glass", "glass"],
      ["wasteland-industrial", "carbon"],
    ]) {
      const pRes = await client.request("tools/call", {
        name: "design_tokens",
        arguments: { skin: "console", mode: "light", palette, design },
      });
      assert.equal(pRes.result.isError, false);
      assert.ok(pRes.result.structuredContent.tokens.accent);
    }

    const invalidTokenRes = await client.request("tools/call", {
      name: "design_tokens",
      arguments: { skin: "unknown-skin" },
    });
    assert.equal(invalidTokenRes.result.isError, true);

    // Tools: design_audit & design_optimize (--fix in temp dir)
    const sampleDir = path.join(tmpRoot, "case");
    mkdirSync(sampleDir, { recursive: true });
    const sampleCss = path.join(sampleDir, "bad.css");
    writeFileSync(
      sampleCss,
      ".title { font-weight: 900; transition: all 180ms ease; backdrop-filter: blur(40px); }\n",
      "utf8",
    );

    const auditRes = await client.request("tools/call", {
      name: "design_audit",
      arguments: { targetPath: sampleDir },
    });
    assert.equal(auditRes.result.isError, false);
    assert.equal(auditRes.result.structuredContent.state, "warn");
    assert.equal(auditRes.result.structuredContent.issueCount, 3);

    const optRes = await client.request("tools/call", {
      name: "design_optimize",
      arguments: { targetPath: sampleDir, fix: true },
    });
    assert.equal(optRes.result.isError, false);
    assert.equal(optRes.result.structuredContent.state, "fixed");
    assert.equal(optRes.result.structuredContent.fixedCount, 3);
    const fixedCss = readFileSync(sampleCss, "utf8");
    assert.ok(fixedCss.includes("font-weight: 600"));
    assert.ok(!fixedCss.includes("transition: all"));
    assert.ok(fixedCss.includes("blur(16px)"));

    // Resources
    const manifestRes = await client.request("resources/read", { uri: "design://manifest" });
    assert.equal(manifestRes.result.contents[0].mimeType, "application/json");
    assert.ok(JSON.parse(manifestRes.result.contents[0].text).items.length >= 479);

    const dtcgRes = await client.request("resources/read", { uri: "design://tokens/dtcg" });
    assert.equal(dtcgRes.result.contents[0].mimeType, "application/json");
    assert.ok(JSON.parse(dtcgRes.result.contents[0].text).semantic);

    const contractRes = await client.request("resources/read", { uri: "design://contract" });
    assert.equal(contractRes.result.contents[0].mimeType, "text/markdown");
    assert.match(contractRes.result.contents[0].text, /OHLao Craft UI · 设计契约/);

    const templatesList = await client.request("resources/templates/list");
    assert.equal(templatesList.result.resourceTemplates.length, 2);

    const llmsRes = await client.request("resources/read", { uri: "design://llms" });
    assert.equal(llmsRes.result.contents[0].mimeType, "text/markdown");
    assert.match(llmsRes.result.contents[0].text, /# OHLao Craft UI/);

    const compScopedRes = await client.request("resources/read", { uri: "design://component/react/UiButton" });
    assert.equal(compScopedRes.result.contents[0].mimeType, "text/markdown");
    assert.match(compScopedRes.result.contents[0].text, /^# UiButton \(`react:UiButton`\)/);

    const compBothRes = await client.request("resources/read", { uri: "design://component/UiToastProvider" });
    assert.equal(compBothRes.result.contents[0].mimeType, "text/markdown");
    assert.match(compBothRes.result.contents[0].text, /vue:UiToastProvider/);
    assert.match(compBothRes.result.contents[0].text, /react:UiToastProvider/);

    const missingRes = await client.request("resources/read", { uri: "design://nonexistent" });
    assert.equal(missingRes.error.code, -32002);

    // Prompts
    const buildPrompt = await client.request("prompts/get", {
      name: "design_build_page",
      arguments: { framework: "react", page: "ai", design: "geist", goal: "Agent console" },
    });
    assert.equal(buildPrompt.result.messages.length, 1);
    assert.match(buildPrompt.result.messages[0].content.text, /UiAgentShell/);
    assert.match(buildPrompt.result.messages[0].content.text, /design_audit/);

    const reviewPrompt = await client.request("prompts/get", {
      name: "design_review_page",
      arguments: { targetPath: sampleDir, autoFix: "true" },
    });
    assert.equal(reviewPrompt.result.messages.length, 1);
    assert.match(reviewPrompt.result.messages[0].content.text, /design_optimize/);
    assert.match(reviewPrompt.result.messages[0].content.text, /Layer 1/);
    assert.match(reviewPrompt.result.messages[0].content.text, /Layer 4/);
    assert.match(reviewPrompt.result.messages[0].content.text, /`P0`/);

    const unknownMethod = await client.request("nonexistent/method");
    assert.equal(unknownMethod.error.code, -32601);

    assert.equal(client.getStderr(), "");
  } finally {
    rmSync(tmpRoot, { recursive: true, force: true });
    await client.close();
  }
});

test("MCP server supports Content-Length framing with UTF-8 multi-byte payloads", async () => {
  const client = createMcpClient("content-length");
  try {
    const init = await client.request("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "lsp-frame-test", version: "1.0.0" },
    });
    assert.equal(init.result.protocolVersion, "2025-03-26");
    client.notify("notifications/initialized");

    const briefRes = await client.request("tools/call", {
      name: "design_brief",
      arguments: { framework: "vue", page: "landing", raw: true },
    });
    assert.equal(briefRes.result.isError, false);
    assert.match(briefRes.result.content[0].text, /OHLao Craft UI|DESIGN\.md · LANDING 设计简报/);

    const ping = await client.request("ping");
    assert.deepEqual(ping.result, {});
    assert.equal(client.getStderr(), "");
  } finally {
    await client.close();
  }
});
