# `@ohlao/craft-ui` (`craft-ui`)

Zero-dependency CLI & native stdio MCP server for **Craft UI** (`@ai-design-system/*`, Vue 3 & React 18/19).

> Note: unscoped `craft-ui` is already occupied on npm (`0.0.7`, 2023), so this package publishes as `@ohlao/craft-ui` and exposes the short `craft-ui` / `craft-ui-mcp` binaries.

## Quick Start

```sh
# 1. Generate a Core 30 + 4-theme project brief
npx @ohlao/craft-ui brief --framework vue
npx @ohlao/craft-ui brief --framework react --page admin

# 2. Search components by user intent
npx @ohlao/craft-ui find --framework react 撤销
npx @ohlao/craft-ui show --framework vue UiDialog --markdown

# 3. Run static aesthetic & downstream P0 guardrails on your project
npx @ohlao/craft-ui audit ./src --downstream --raw
npx @ohlao/craft-ui optimize ./src --raw

# 4. Launch zero-dependency native stdio MCP server
npx @ohlao/craft-ui mcp
```

## MCP Client Configuration

```json
{
  "mcpServers": {
    "craft-ui": {
      "command": "npx",
      "args": ["-y", "@ohlao/craft-ui", "mcp"]
    }
  }
}
```
