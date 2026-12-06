# Repository Instructions for AI Coding Agents

This file provides repository conventions and verification gates for GitHub Copilot and AI coding agents (Grok Build, Claude Code, Codex, Gemini CLI, Antigravity, Cursor) working on **OHLao Craft UI (`AI-Design-System`)**.

## Repository Structure

- **Vue & React component libraries**: `packages/ui/` (`@ai-design-system/ui`) and `packages/react/` (`@ai-design-system/react`)
- **Shared design foundations**:
  - Tokens & W3C DTCG definitions: `packages/tokens/` (`dtcg.tokens.json`, `tokens.css`)
  - Layered stylesheets: `packages/styles/` (`core / languages / effects / ai / studio`)
  - WebGL2/shader effects & stream protocol: `packages/effects/`, `packages/stream/`
- **AI-native tooling**:
  - Zero-dependency stdio MCP Server: `scripts/mcp-server.mjs` (`npm run ui:mcp`)
  - Portable design skill: `skills/ai-design-system/`
  - Registry & CLI: `registry/manifest.json`, `scripts/ui.mjs`

## Workflow for AI Coding Agents

1. Before generating or editing UI code, consult `DESIGN.md` and query real exported components and `--ui-*` tokens via `npm run ui:mcp` (or `npm run ui -- brief`, `npm run ui -- find`, `npm run ui -- show`).
2. Follow anti-AI-slop rules enforced by `npm run ui -- audit` (avoid hardcoded gradients/hex colors, `.ui-* !important` overrides, `font-weight: 900`, `transition: all`, and unthrottled scroll listeners).
3. Keep Vue and React public APIs aligned where applicable, without introducing extra runtime dependencies into `@ai-design-system/react`.

## Required Verification Gates

Run relevant checks before committing:

- Rebuild registry after component/token changes: `npm run build:registry`
- Full checks (unit tests, types, build, registry): `npm run check`
- Anti-AI-slop audit & optimizer: `npm run ui -- audit` and `npm run ui -- optimize`
- Package & doctor checks: `npm run ui -- doctor` and `npm run check:packages`
