import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendAndWaitJson } from "../../factory.js";

const schema = z.object({
  direction: z.enum(["Incoming", "Outgoing", "Both"]).default("Both"),
  remoteNameFilter: z.string().optional(),
  limit: z.number().int().min(1).max(5000).default(500),
  maxCallsPerRemote: z.number().int().min(1).max(500).default(25),
});

export default function register(server: McpServer): void {
  server.registerTool("export-remote-logs", {
    title: "Export structured remote logs",
    description: "Export captured Cobalt calls as structured JSON together with inferred argument type counts.",
    inputSchema: schema,
  }, async (input) => (await sendAndWaitJson({ type: "export-remote-logs", data: input, timeoutMs: 60_000 })).response);

  server.registerTool("infer-remote-schemas", {
    title: "Infer remote argument schemas",
    description: "Infer observed argument types for each captured remote, direction, and method.",
    inputSchema: schema,
  }, async (input) => {
    const result = await sendAndWaitJson<{ schemas?: unknown }>({ type: "export-remote-logs", data: input, timeoutMs: 60_000 });
    if (result.data) result.response.content[0]!.text = JSON.stringify(result.data.schemas ?? {}, null, 2);
    return result.response;
  });
}
