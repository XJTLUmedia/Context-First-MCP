#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
  // A transitive dotenv loader otherwise prints human-readable banners on stdout,
  // corrupting the stdio JSON-RPC transport before initialization.
  process.env.DOTENV_CONFIG_QUIET = "true";
  process.env.DOTENV_CONFIG_DEBUG = "false";
  const { createContextFirstServer } = await import("@xjtlumedia/context-first-mcp-server");
  const { server, store } = createContextFirstServer({
    name: "context-first-mcp",
    version: JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version,
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Graceful shutdown
  const shutdown = () => {
    store.destroy();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Fatal error starting Context-First MCP server:", err);
  process.exit(1);
});
