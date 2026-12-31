<div align="center">

# Context-First MCP

**The MCP server that keeps your AI grounded, coherent, and honest — across every turn.**

[![npm version](https://img.shields.io/npm/v/context-first-mcp?color=blue)](https://www.npmjs.com/package/context-first-mcp)
[![npm downloads](https://img.shields.io/npm/dm/context-first-mcp?color=brightgreen)](https://www.npmjs.com/package/context-first-mcp)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![MCP Compatible](https://img.shields.io/badge/MCP-compatible-purple)](https://modelcontextprotocol.io)
[![Smithery](https://img.shields.io/badge/Smithery-listed-orange)](https://smithery.ai)
[![Glama](https://glama.ai/mcp/servers/badge)](https://glama.ai/mcp/servers)
[![Node ≥18](https://img.shields.io/badge/node-%3E%3D18-blue)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6)](https://www.typescriptlang.org)

```bash
npx context-first-mcp
```

*Works instantly with Claude Desktop · Cursor · VS Code · any MCP client · Vercel remote — zero API keys needed.*

</div>

---

> **8 callable MCP tools** combine context checks, session-scoped memory, reasoning, and structured research. `context_loop` returns a suggested next action. These are heuristic aids, not guarantees of truth or execution correctness.

---

## Why Your AI Conversations Break Down

Long AI conversations fail in predictable ways. Context-First helps inspect and mitigate these four patterns:

| Failure Mode | What Goes Wrong | Context-First Solution |
|---|---|---|
| **Context Drift** | AI forgets earlier decisions and intent as the conversation grows | `context_loop` + `context_health(check: drift)` continuously re-anchor every turn |
| **Silent Contradiction** | New inputs silently overrule established facts — the AI doesn't notice | `context_health(check: conflict)` compares every input against locked ground truth |
| **Vague Execution** | AI proceeds on underspecified requirements, producing misaligned output | `context_health(check: ambiguity/abstention)` ask clarifying questions instead of guessing |
| **Hallucinated Success** | Tool outputs *look* successful but didn't actually achieve the goal | `context_health(check: verify)` assesses whether the outcome matches the stated intent |

---

## What You Get

The installed server exposes these eight tool names: `context_loop`, `context_health`, `sandbox`, `memory`, `reason`, `truthcheck`, `research_pipeline`, `export_research_files`. The capability names below are selector values, not separate MCP tools.

**Session lifetime:** this release keeps remembered content and locked facts in the running server process, scoped by `sessionId`. Locked-state entries have a 30-minute idle TTL. After server restart (including serverless cold starts), re-seed the facts and notes you need. Research pipeline files explicitly written to disk are separate artifacts, not automatically restored memory. Use a trusted project-local handoff for work across restarts.

---

## Quick Start

### npx — zero install

```bash
npx context-first-mcp
```

### Claude Desktop

```json
{
  "mcpServers": {
    "context-first": {
      "command": "npx",
      "args": ["-y", "context-first-mcp"]
    }
  }
}
```

### Cursor / VS Code

```json
{
  "mcp": {
    "servers": {
      "context-first": {
        "command": "npx",
        "args": ["-y", "context-first-mcp"]
      }
    }
  }
}
```

### Remote (Streamable HTTP)

```json
{
  "mcpServers": {
    "context-first": {
      "url": "https://context-first-mcp.vercel.app/api/mcp"
    }
  }
}
```

### Deploy your own Vercel instance

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/XJTLUmedia/Context-First-MCP&root-directory=packages/remote-server)

---

## Two-minute repeat-use quickstart (local stdio)

Set one named `sessionId` per project/task. Use this synthetic example through your MCP client or MCP Inspector:

```text
context_loop({sessionId:"demo",messages:[{role:"user",content:"Preserve the public API.",turn:1}]})
context_health({sessionId:"demo",check:"set_state",params:{key:"required_library",value:"SQLite",source:"user-confirmed"}})
context_health({sessionId:"demo",check:"conflict",params:{newMessage:"Change required_library from SQLite to PostgreSQL."}})
memory({sessionId:"demo",action:"store",params:{role:"user",content:"Project rule: preserve the public API and use SQLite for local persistence."}})
memory({sessionId:"demo",action:"recall",params:{query:"SQLite public API constraints"}})
```

The conflict check should flag the proposed change; the recall should return the stored rule. Continue the same session on later turns and read the directive, then verify actual work with independent tests or source evidence. Before ending the working session, write the decisions, corrections and actual test evidence into your own local handoff document if you need them tomorrow. **Do not use a shared process for mutually untrusted users.** The session ID routes state, not authentication. Use a dedicated process per workspace or trust boundary.

For memory calls, use the outer `sessionId`. Legacy nested-only `params.sessionId` is accepted. If both are present they must match, otherwise the call is rejected; omitting both selects `default`.

## Tool Reference (8 callable tools)

| Tool | Selectors / purpose |
|---|---|
| `context_loop` | Aggregate health checks and directive |
| `context_health` | `check`: recap, conflict, ambiguity, verify, entropy, abstention, grounding, drift, depth, get_state, set_state, clear_state, history |
| `sandbox` | `action`: discover, quarantine, merge; logical isolation of analysis, not an OS sandbox |
| `memory` | `action`: store, recall, compact, graph, inspect, curate; use `params` for the selected operation |
| `reason` | `method`: inftythink, coconut, extracot, mindevolution, kagthinker |
| `truthcheck` | `check`: probe, truth_direction, ncb, logic, verify_first, ioe, self_critique |
| `research_pipeline` | Structured research stages; writes research artifacts to disk and needs your sources |
| `export_research_files` | Export research artifacts, separate from process-local memory |

Check `tools/list` in the actual client for the schemas; sub-operation names are not callable individually.

---

## Built on Peer-Reviewed Research

Every core algorithm traces back to a published paper:

| Algorithm | Paper | arXiv | Tool |
|-----------|-------|-------|------|
| MCP-Zero | Active Tool Request | [2506.01056](https://arxiv.org/abs/2506.01056) | `discover_tools` |
| ScaleMCP | Semantic Tool Grouping | [2505.06416](https://arxiv.org/abs/2505.06416) | `discover_tools` registry |
| ERGO | Entropy-based Quality | [2510.14077](https://arxiv.org/abs/2510.14077) | `entropy_monitor` |
| RLAAR | Calibrated Abstention | [2510.18731](https://arxiv.org/abs/2510.18731) | `abstention_check` |

**Implementation highlights:**
- **Proxy Entropy (ERGO):** 4 response-level proxy signals (lexical diversity, contradiction density, hedge-word frequency, n-gram repetition) replace inaccessible token-level logprobs. Composite score above threshold triggers adaptive context reset.
- **TF-IDF Discovery (MCP-Zero):** Pure TypeScript, zero external dependencies. Indexes all tool descriptions at startup; cosine similarity routes queries to the top-k relevant tools only.
- **Inference-Time Abstention (RLAAR):** 5-dimension confidence scoring replaces the RL training loop. Abstains with targeted questions when confidence < threshold — no hallucination fallback.

### Export Helper (1 tool)

| Tool | Description |
|------|-------------|
| `export_research_files` | Writes research artifacts directly to disk. It can automatically expand and write every verified report chunk without asking the LLM to loop `finalize` manually, and it can also write every gathered raw-evidence batch even when `verify` has not passed. |

#### context_loop Pipeline

```
context_loop (single MCP tool call)
├── Stage 1: INGEST     — Store messages to session history
├── Stage 2: RECAP      — Extract intents, decisions, summaries
├── Stage 3: CONFLICT   — Detect contradictions against ground truth
├── Stage 4: AMBIGUITY  — Check for underspecified requirements
├── Stage 5: ENTROPY    — Monitor output quality degradation (ERGO)
├── Stage 6: ABSTENTION — Multi-dimensional confidence check (RLAAR)
├── Stage 7: DISCOVERY  — Suggest relevant next tools (MCP-Zero)
└── Stage 8: SYNTHESIS   — Combine signals → action recommendation + LLM directive
```

**Synthesis Priority:** `abstain` > `reset` > `clarify` > `proceed`

Each stage runs with independent error isolation — a failure in one stage doesn't block the others. The result includes per-stage timing, status, and detailed results for observability.

#### LLM Directive (NEW)

The `context_loop` response includes a top-level `directive` object designed for LLM consumption — a compact, actionable instruction that replaces the need to parse nested stage results:

```json
{
  "directive": {
    "action": "clarify",
    "instruction": "Before proceeding, resolve these issues with the user:\n1. Could you specify exactly what you mean?\n2. Is this a firm requirement or still open for discussion?",
    "questions": ["Could you specify exactly what you mean?", "Is this a firm requirement?"],
    "contextHealth": 0.62,
    "autoExtractedFacts": { "framework": "React", "deploy_to": "Vercel" },
    "suggestedNextTools": ["context_health", "sandbox"]
  }
}
```

---

## How `context_loop` Works

```
context_loop (single MCP tool call)
├── Stage 1: INGEST     — Store messages to session history
├── Stage 2: RECAP      — Extract intents, decisions, summaries
├── Stage 3: CONFLICT   — Detect contradictions against ground truth
├── Stage 4: AMBIGUITY  — Check for underspecified requirements
├── Stage 5: ENTROPY    — Monitor output quality degradation (ERGO)
├── Stage 6: ABSTENTION — Multi-dimensional confidence check (RLAAR)
├── Stage 7: DISCOVERY  — Suggest relevant next tools (MCP-Zero)
└── Stage 8: SYNTHESIS  — Combine signals → action + directive
```

**Synthesis priority:** `abstain` > `reset` > `clarify` > `proceed`

Each stage runs with independent error isolation. The `directive` response field carries everything an LLM needs:

| Field | Description |
|-------|-------------|
| `action` | `proceed` · `clarify` · `reset` · `abstain` |
| `instruction` | Plain-language guidance for the LLM's next step |
| `questions` | Aggregated clarifying questions (ambiguity + abstention + conflicts) |
| `contextHealth` | 0–1 composite score. 1 = healthy, 0 = degraded |
| `autoExtractedFacts` | Key-value facts auto-extracted from user messages and stored as ground truth |
| `suggestedNextTools` | Relevant tools the LLM should consider next |

**Smart defaults:** `currentInput` is auto-inferred from the last user message. Facts like "use React" are extracted and stored automatically.

---

## Usage Protocol: Getting the Most from Context-First

> **The #1 mistake:** LLMs treat `context_loop` as optional. It's not — it's the backbone.

### Built-in Enforcement (v1.2.1+)

The server ships with four compliance mechanisms that require zero configuration:

1. **Server Instructions** — Full usage protocol injected at MCP handshake via `ServerOptions.instructions`
2. **Bootstrap Gate** — First non-`context_loop` call appends a strong redirect reminder
3. **Cross-Tool Reminders** — After 3 consecutive calls without `context_loop`, reminders appear in tool responses
4. **MCP Prompts** — `context-first-protocol` and `research-protocol` prompt templates available on demand

### Reinforce in Your System Prompt (Optional)

```
When using Context-First MCP:
1. Call context_loop BEFORE any complex task
2. Call context_loop every 2–3 tool calls
3. Call context_loop AFTER generating long-form output
4. ALWAYS follow directive.action (proceed/clarify/reset/abstain/deepen/verify)
5. Use memory(action: store) to save findings; memory(action: recall) to retrieve them
```

### Research Task Workflow

`research_pipeline` orchestrates memory, phase control, reasoning, and autonomous file writing. It is not a web crawler — bring your own sources from web search, GitHub, fetch tools, PDFs, or any other MCP.

```
Phase 1 · Init     research_pipeline(init) → sets up state, enables autonomous file writing
Phase 2 · Gather   ONE web search → research_pipeline(gather) → file written to disk → repeat
Phase 3 · Analyze  research_pipeline(analyze) → reasoning engines produce clean analysis file
Phase 4 · Verify   research_pipeline(verify) → context health gate (non-blocking)
Phase 5 · Finalize research_pipeline(finalize) → synthesis.md + all batch files on disk

Automation shortcut:
  export_research_files(outputDir, exportVerifiedReport=true)  → write all report chunks
  export_research_files(outputDir, exportRawEvidence=true)     → write all evidence batches
```

**Autonomous file writing is always on.** Files are written to `./context-first-research-output/` by default — no LLM cooperation required. Pass `outputDir` to override.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│               @xjtlumedia/context-first-mcp-server            │
│                     (Core — shared logic)                     │
│                                                               │
│  Layer 1: Context Health    (9 tools)                         │
│  Layer 2: Sandbox           (3 tools)                         │
│  Layer 3: Session Memory (6 actions)                         │
│  Layer 4: Advanced Reasoning(5 tools)                         │
│  Layer 5: Truthfulness      (7 tools)                         │
│  State (4) · Orchestrator · Pipeline · Export                 │
└──────────────┬───────────────────────┬──────────────────────┘
               │                       │
        ┌──────▼──────┐         ┌──────▼────────┐
        │ stdio-server │         │ remote-server │
        │ (npx local)  │         │   (Vercel)    │
        │   stdio      │         │ Streamable    │
        │  8 tools    │         │    HTTP       │
        └──────────────┘         │   8 tools    │
                                 └───────────────┘
```

- **Core library** (`@xjtlumedia/context-first-mcp-server`): All tool implementations. Zero external API keys — heuristic-based by default.
- **stdio-server** (`context-first-mcp`): `npx` entry point, stdio transport, 8 tools.
- **remote-server**: Vercel serverless, Streamable HTTP transport, 8 tools.

---

## Frontend Demo

Try the frontend demo in your browser at **[context-first-mcp.vercel.app](https://context-first-mcp.vercel.app)**.

---

## Development

```bash
git clone https://github.com/XJTLUmedia/Context-First-MCP.git
cd Context-First-MCP
pnpm install

# Build everything
pnpm build

# Run stdio server
cd packages/stdio-server && pnpm start

# Run frontend
cd packages/frontend && pnpm dev

# Tests
pnpm test
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)

---

<div align="center">

**Context-First MCP** · [@xjtlumedia/context-first-mcp-server](https://www.npmjs.com/package/@xjtlumedia/context-first-mcp-server) · [context-first-mcp](https://www.npmjs.com/package/context-first-mcp)

*Built for every developer tired of watching their AI lose the plot.*

</div>

## Release source integrity

The npm 1.2.6 compiled packages contain behavior absent from the public source checkout that their `gitHead` identifies. The committed manifests here are not the published 1.2.6 release manifests. Do **not** publish from this tree as a replacement for 1.2.6 until the original release source is recovered and the session-isolation regression passes. Source maps in both 1.2.6 archives omit `sourcesContent`; they do not restore that missing source.

For future releases, run `CONTEXT_FIRST_RELEASE_VERSION=<planned-version> pnpm check:release` after synchronizing manifests, building and committing the source. This checks version alignment and a clean source tree; also pack and smoke-test the installable CLI (including session IDs) before publishing. The version check alone is not a complete release audit.
