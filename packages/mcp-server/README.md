<div align="center">

# @xjtlumedia/context-first-mcp-server

**Core library powering the Context-First MCP ecosystem — 8 callable MCP tools across layered capabilities for context health, memory, reasoning, and truthfulness.**

[![npm version](https://img.shields.io/npm/v/@xjtlumedia/context-first-mcp-server?color=blue)](https://www.npmjs.com/package/@xjtlumedia/context-first-mcp-server)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](../../LICENSE)
[![MCP Compatible](https://img.shields.io/badge/MCP-compatible-purple)](https://modelcontextprotocol.io)
[![Node ≥18](https://img.shields.io/badge/node-%3E%3D18-blue)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6)](https://www.typescriptlang.org)

</div>

---

> **Looking for the ready-to-run MCP server?** Use [`context-first-mcp`](https://www.npmjs.com/package/context-first-mcp) via `npx context-first-mcp` — zero install needed.
>
> This package is the **shared core library** consumed by the stdio and remote servers. Use it if you are building your own MCP transport layer or embedding Context-First tools in a larger application.

---

## Installation

```bash
npm install @xjtlumedia/context-first-mcp-server
# or
pnpm add @xjtlumedia/context-first-mcp-server
```

**Node ≥ 18 required.**

---

## What This Package Exports

### `createContextFirstServer(options?)`

Creates a fully configured [`McpServer`](https://github.com/modelcontextprotocol/typescript-sdk) instance with 8 MCP tools registered, MCP prompts attached, and server-level usage instructions injected (visible to LLMs during handshake).

```ts
import { createContextFirstServer } from "@xjtlumedia/context-first-mcp-server";

const { server, store } = createContextFirstServer({ name: "my-context-first-server", version: "1.0.0" });

// Connect to any MCP transport
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
const transport = new StdioServerTransport();
await server.connect(transport);
```

### State & Session

```ts
import { SessionStore, SiloManager } from "@xjtlumedia/context-first-mcp-server";

const store = new SessionStore();       // Per-session key-value + history
const silos = new SiloManager(store);   // Multi-agent quarantine silos
```

### Tool Catalog (TF-IDF Discovery)

```ts
import { ToolCatalog, TfIdfIndexer } from "@xjtlumedia/context-first-mcp-server";

const catalog = new ToolCatalog();
// catalog.registerBatch([...]) — register tools for semantic routing
// catalog.query("search query", topK) — returns relevant tools only
```

### Process-local Memory

Memory and locked state live in the running server process and are scoped by session ID. Restarting the server clears them; locked-state entries have a 30-minute idle TTL. These IDs are routing labels, not authentication; use a dedicated process for each trust boundary. For `memory` calls, prefer the outer `sessionId`; a legacy nested-only ID is accepted, but conflicting IDs are rejected and omitting both uses `default`.

```ts
import { UnifiedMemoryManager } from "@xjtlumedia/context-first-mcp-server";
```

### Type Exports

All state, registry, and memory types are re-exported:

```ts
import type {
  // State types
  SessionState, HistoryEntry, GroundTruth,
  // Registry types
  ToolEntry,
  // Memory types
  MemoryEpisode, MemoryTier,
} from "@xjtlumedia/context-first-mcp-server";
```

---

## Tool Layers

| Callable MCP tool | Selectors / purpose |
|---|---|
| `context_loop` | Overall context check and directive |
| `context_health` | `check`: recap, conflict, ambiguity, verify, entropy, abstention, grounding, drift, depth, get_state, set_state, clear_state, history |
| `sandbox` | `action`: discover, quarantine, merge (logical state isolation, not an OS sandbox) |
| `memory` | `action`: store, recall, compact, graph, inspect, curate |
| `reason` | `method`: inftythink, coconut, extracot, mindevolution, kagthinker |
| `truthcheck` | `check`: probe, truth_direction, ncb, logic, verify_first, ioe, self_critique |
| `research_pipeline` | Structured research and file output |
| `export_research_files` | Export research artifacts |

Selector values are not separately callable MCP tools. Check the actual `tools/list` schemas.

---

## Architecture

This package is the shared core consumed by both transport layers:

```
@xjtlumedia/context-first-mcp-server   ← this package
├── 8 MCP tools and their internal operations
├── SessionStore · SiloManager
├── UnifiedMemoryManager
├── ToolCatalog · TfIdfIndexer
├── Engine: loop-freshness, NLP utils
└── Research pipeline (autonomous file writing)

        ↑ imported by
        │
        ├── context-first-mcp         (npx / stdio transport)
        └── @xjtlumedia/context-first-remote-server  (Vercel / HTTP transport)
```

---

## Usage Protocol

When `createContextFirstServer()` connects to an LLM-facing client, the `CONTEXT_FIRST_INSTRUCTIONS` are injected at handshake time via `ServerOptions.instructions`. The LLM receives:

- Mandatory `context_loop` call cadence
- Research workflow: **interleave** one search → one `research_pipeline(gather)` → repeat
- Memory preservation guide (`memory` with `action: store` / `action: recall`)
- Autonomous file writing: pipeline writes `*.batch-N.topic.md`, `*.analysis.md`, `*.synthesis.md` to disk without LLM cooperation

---

## Research Pipeline — Autonomous File Writing

```
research_pipeline({ action: "init",     topic, outputDir? }) → state initialized, outputDir confirmed
research_pipeline({ action: "gather",   content, topic })   → batch-N.topic.md written to disk
research_pipeline({ action: "analyze",  problem })          → analysis.md written to disk
research_pipeline({ action: "verify",   claims })           → health gate (non-blocking)
research_pipeline({ action: "finalize" })                   → synthesis.md + all batch files on disk
```

`outputDir` defaults to `./context-first-research-output/` when not provided. Set it explicitly to control the output location.

---

## Development

```bash
git clone https://github.com/XJTLUmedia/Context-First-MCP.git
cd Context-First-MCP
pnpm install

# Build this package only
pnpm --filter @xjtlumedia/context-first-mcp-server build

# Run tests
pnpm --filter @xjtlumedia/context-first-mcp-server test

# Type-check only
pnpm --filter @xjtlumedia/context-first-mcp-server exec tsc --noEmit
```

---

## Related Packages

| Package | Description |
|---------|-------------|
| [`context-first-mcp`](https://www.npmjs.com/package/context-first-mcp) | `npx`-ready stdio server — the easiest way to run Context-First |
| [`@xjtlumedia/context-first-remote-server`](https://github.com/XJTLUmedia/Context-First-MCP/tree/main/packages/remote-server) | Vercel Streamable HTTP transport |

Full documentation, Claude Desktop / Cursor / VS Code setup, and the tool reference are in the [main README](https://github.com/XJTLUmedia/Context-First-MCP#readme).

---

## License

[MIT](../../LICENSE) — © XJTLUmedia
