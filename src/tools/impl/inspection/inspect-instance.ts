import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendAndWaitJson } from "../../factory.js";

export default function register(server: McpServer): void {
  server.registerTool("inspect-instance", {
    title: "Inspect one Roblox instance",
    description: "Return selected properties, attributes, tags, children, identity, and optional signal connection counts.",
    inputSchema: z.object({
      path: z.string().describe("Luau expression resolving to the instance"),
      properties: z.array(z.string()).optional(),
      signals: z.array(z.string()).optional(),
      maxChildren: z.number().int().min(0).max(500).default(50),
    }),
  }, async (input) => (await sendAndWaitJson({ type: "inspect-instance", data: input })).response);
}
