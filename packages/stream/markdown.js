// Streaming Unterminated Markdown Repairer & Stable-Block Splitter
// Zero-dependency mechanism inspired by vercel/streamdown:
// repairs half-streamed LLM markdown tokens cleanly without breaking valid code fences or prose currency.

function repairInlineSegment(segment) {
  let out = segment;

  // 1. Strip incomplete trailing image syntax ![alt](partial-url or ![partial-alt
  out = out.replace(/!\[[^\]]*\]\([^)\n]*$/, "");
  out = out.replace(/!\[[^\]\n]*$/, "");

  // 2. Downgrade incomplete trailing link [label](partial-url -> label
  out = out.replace(/\[([^\]\n]+)\]\([^)\n]*$/, "$1");

  // 3. Scan character-by-character for inline code spans and emphasis/math delimiters
  const stack = [];
  let i = 0;
  while (i < out.length) {
    const ch = out[i];

    // Escaped character
    if (ch === "\\" && i + 1 < out.length) {
      i += 2;
      continue;
    }

    // Inline code backticks (exact-length matching per CommonMark)
    if (ch === "`") {
      let run = 1;
      while (i + run < out.length && out[i + run] === "`") run++;
      const top = stack[stack.length - 1];
      if (top && top.kind === "code") {
        if (top.len === run) stack.pop();
      } else {
        stack.push({ kind: "code", token: "`".repeat(run), len: run });
      }
      i += run;
      continue;
    }

    // Skip emphasis/math parsing while inside an inline code span
    if (stack.length > 0 && stack[stack.length - 1].kind === "code") {
      i++;
      continue;
    }

    // Block math $$
    if (ch === "$" && out[i + 1] === "$") {
      const idx = findLastStackIndex(stack, "$$");
      if (idx >= 0) stack.splice(idx, 1);
      else stack.push({ kind: "math-block", token: "$$" });
      i += 2;
      continue;
    }

    // Inline math $ (avoid false-positive prose currency like "$100" or "$ 50")
    if (ch === "$") {
      const idx = findLastStackIndex(stack, "$");
      if (idx >= 0) {
        stack.splice(idx, 1);
      } else {
        const next = out[i + 1] ?? "";
        const prev = i > 0 ? out[i - 1] : " ";
        const looksLikeMath = next !== "" && next !== " " && next !== "\n" && !/\d/.test(next) && !/\w/.test(prev);
        if (looksLikeMath) {
          stack.push({ kind: "math-inline", token: "$" });
        }
      }
      i++;
      continue;
    }

    // Two-char paired delimiters: **, __, ~~
    const two = out.slice(i, i + 2);
    if (two === "**" || two === "__" || two === "~~") {
      // Avoid mid-word snake_case__foo opening
      if (two === "__" && i > 0 && /\w/.test(out[i - 1]) && /\w/.test(out[i + 2] ?? "")) {
        i += 2;
        continue;
      }
      const idx = findLastStackIndex(stack, two);
      if (idx >= 0) stack.splice(idx, 1);
      else stack.push({ kind: "delim", token: two });
      i += 2;
      continue;
    }

    // Single asterisk italic (ignore list bullets like "* item" at line start)
    if (ch === "*") {
      const prev = i > 0 ? out[i - 1] : "\n";
      const next = out[i + 1] ?? "";
      const isBullet = (prev === "\n" || i === 0) && (next === " " || next === "\t");
      if (!isBullet) {
        const idx = findLastStackIndex(stack, "*");
        if (idx >= 0) {
          stack.splice(idx, 1);
        } else if (next && next !== " " && next !== "\n") {
          stack.push({ kind: "delim", token: "*" });
        }
      }
      i++;
      continue;
    }

    i++;
  }

  if (stack.length === 0) return out;

  // Drop bare trailing open delimiter that has no content after it (e.g. "hello **")
  let suffix = "";
  for (let k = stack.length - 1; k >= 0; k--) {
    const entry = stack[k];
    if (entry.kind === "math-block") {
      suffix += out.endsWith("\n") ? "$$" : "\n$$";
    } else {
      suffix += entry.token;
    }
  }
  return out + suffix;
}

function findLastStackIndex(stack, token) {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].token === token) return i;
  }
  return -1;
}

/**
 * Repair unterminated streaming Markdown (fenced code blocks, inline code, bold, italic,
 * strikethrough, LaTeX math, incomplete links/images) without mutating completed code blocks.
 */
export function repairStreamingMarkdown(input) {
  if (typeof input !== "string" || input.length === 0) return "";
  const normalized = input.replaceAll("\r\n", "\n");
  const lines = normalized.split("\n");

  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;
  let lastFenceCloseLine = -1;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const match = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (!inFence) {
      if (match) {
        inFence = true;
        fenceChar = match[1][0];
        fenceLen = match[1].length;
      }
    } else if (match && match[1][0] === fenceChar && match[1].length >= fenceLen && match[2].trim() === "") {
      inFence = false;
      fenceChar = "";
      fenceLen = 0;
      lastFenceCloseLine = idx;
    }
  }

  if (inFence) {
    const closing = fenceChar.repeat(fenceLen);
    return normalized.endsWith("\n") ? `${normalized}${closing}` : `${normalized}\n${closing}`;
  }

  // Only repair inline markdown after the last completed code fence so fenced code stays untouched
  if (lastFenceCloseLine >= 0) {
    const prefix = lines.slice(0, lastFenceCloseLine + 1).join("\n");
    const tail = lines.slice(lastFenceCloseLine + 1).join("\n");
    if (!tail) return prefix;
    return `${prefix}\n${repairInlineSegment(tail)}`;
  }

  return repairInlineSegment(normalized);
}

/**
 * Split streaming Markdown into completed memoizable blocks (`stable`) + active trailing block (`tail`),
 * respecting fenced code blocks and display math blocks so blank lines inside fences never split mid-block.
 */
export function splitStreamingMarkdownBlocks(input) {
  if (typeof input !== "string" || input.length === 0) {
    return { stable: [], tail: "", repairedTail: "", repairedFull: "" };
  }
  const normalized = input.replaceAll("\r\n", "\n");
  const lines = normalized.split("\n");

  const blocks = [];
  let current = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;
  let inDisplayMath = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!inDisplayMath) {
      const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
      if (!inFence && fenceMatch) {
        inFence = true;
        fenceChar = fenceMatch[1][0];
        fenceLen = fenceMatch[1].length;
        current.push(line);
        continue;
      }
      if (inFence) {
        current.push(line);
        if (fenceMatch && fenceMatch[1][0] === fenceChar && fenceMatch[1].length >= fenceLen && fenceMatch[2].trim() === "") {
          inFence = false;
          fenceChar = "";
          fenceLen = 0;
        }
        continue;
      }
    }

    if (trimmed === "$$") {
      inDisplayMath = !inDisplayMath;
      current.push(line);
      continue;
    }

    if (!inFence && !inDisplayMath && trimmed === "") {
      if (current.length > 0) {
        blocks.push(current.join("\n"));
        current = [];
      }
      continue;
    }

    current.push(line);
  }

  const trailingBlank = normalized.endsWith("\n\n");
  if (current.length > 0) {
    blocks.push(current.join("\n"));
  }

  if (blocks.length === 0) {
    return { stable: [], tail: "", repairedTail: "", repairedFull: "" };
  }

  if (trailingBlank && !inFence && !inDisplayMath) {
    return {
      stable: blocks,
      tail: "",
      repairedTail: "",
      repairedFull: blocks.join("\n\n"),
    };
  }

  const stable = blocks.slice(0, -1);
  const tail = blocks[blocks.length - 1];
  const repairedTail = repairStreamingMarkdown(tail);
  const repairedFull = [...stable, repairedTail].filter(Boolean).join("\n\n");

  return { stable, tail, repairedTail, repairedFull };
}
