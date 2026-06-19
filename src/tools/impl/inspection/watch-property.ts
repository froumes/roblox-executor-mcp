import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendAndWaitJson } from "../../factory.js";

export default function register(server: McpServer): void {
  server.registerTool("watch-property", {
    title: "Wait for a Roblox property change",
    description: "Wait efficiently for one instance property to change, returning its old and new structured values.",
    inputSchema: z.object({
      path: z.string(), property: z.string(), timeoutSeconds: z.number().min(0.1).max(120).default(10),
    }),
  }, async (input) => (await sendAndWaitJson({ type: "watch-property", data: input, timeoutMs: (input.timeoutSeconds + 2) * 1000 })).response);
}
