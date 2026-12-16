import { describe, expect, it } from "vitest";
import { createSupabaseHandler } from "@lovable.dev/mcp-js/stacks/supabase";
import mcp from "./index";

const connectorUrl = "https://c--a0d1dec5-056d-4b56-821f-f25df07c9516-prod.lovable.cloud/functions/v1/mcp";

describe("MCP proxy resource discovery", () => {
  it("advertises the exact connector resource even when the runtime host differs", async () => {
    const handler = createSupabaseHandler(mcp, { functionName: "mcp" });
    const response = await handler(new Request("https://runtime.example/functions/v1/mcp/.well-known/oauth-protected-resource"));
    expect(response.status).toBe(200);
    expect((await response.json()).resource).toBe(connectorUrl);
  });

  it("keeps unauthenticated calls blocked and points discovery at the connector host", async () => {
    const handler = createSupabaseHandler(mcp, { functionName: "mcp" });
    const response = await handler(new Request("https://runtime.example/functions/v1/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1" } } }),
    }));
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toContain(`resource_metadata="${connectorUrl}/.well-known/oauth-protected-resource"`);
  });
});