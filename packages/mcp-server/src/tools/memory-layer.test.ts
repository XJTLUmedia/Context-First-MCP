import { describe, it, expect } from "vitest";
import { UnifiedMemoryManager } from "../memory/manager.js";
import { handleMemoryLayer, memoryLayerInputSchema } from "./memory-layer.js";

describe("memory session routing", () => {
  const operations = [
    ["store", { role: "user", content: "uniquealpha rule: mock the clock" }],
    ["recall", { query: "uniquealpha" }],
    ["compact", {}],
    ["graph", { action: "stats" }],
    ["inspect", { tier: "all" }],
    ["curate", { action: "top" }],
  ] as const;

  it("routes every memory action using the outer ID and keeps named sessions isolated", async () => {
    const manager = new UnifiedMemoryManager();
    const call = async (input: unknown) => JSON.parse((await handleMemoryLayer(manager, memoryLayerInputSchema.parse(input))).content[0].text);
    for (const [action, params] of operations) {
      const out = await call({ sessionId: "alpha", action, params });
      expect(out.error).toBeUndefined();
      expect(out.sessionId).toBe("alpha");
    }
    expect((await call({ sessionId: "alpha", action: "recall", params: { query: "uniquealpha" } })).items.some((item: { content: string }) => item.content.includes("uniquealpha"))).toBe(true);
    expect((await call({ sessionId: "beta", action: "recall", params: { query: "uniquealpha" } })).items).toEqual([]);
  });

  it("supports omitted and legacy nested-only IDs, and refuses conflicting or malformed nested IDs before dispatch", async () => {
    const manager = new UnifiedMemoryManager();
    const call = async (input: unknown) => {
      const out = await handleMemoryLayer(manager, memoryLayerInputSchema.parse(input));
      return { ...JSON.parse(out.content[0].text), isError: out.isError };
    };
    expect((await call({ action: "store", params: { role: "user", content: "default marker" } })).sessionId).toBe("default");
    expect((await call({ action: "store", params: { sessionId: "legacy", role: "user", content: "legacy marker" } })).sessionId).toBe("legacy");
    expect((await call({ sessionId: "legacy", action: "recall", params: { sessionId: "legacy", query: "legacy marker" } })).items.length).toBeGreaterThan(0);
    for (const [action, params] of operations) {
      const out = await call({ sessionId: "beta", action, params: { ...params, sessionId: "alpha" } });
      expect(out.isError).toBe(true);
      expect(out.error).toContain("Conflicting sessionId");
    }
    expect((await call({ action: "recall", params: { sessionId: 123, query: "marker" } })).isError).toBe(true);
    expect(manager.episodes.getSessionEpisodes("alpha")).toEqual([]);
  });
});
