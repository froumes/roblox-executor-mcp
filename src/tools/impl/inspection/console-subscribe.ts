import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendAndWaitJson } from "../../factory.js";

export default function register(server: McpServer): void {
  server.registerTool("console-subscribe", {
    title: "Read new Roblox console entries",
    description: "Return console entries after a cursor. Pass the returned cursor on the next call to stream only new logs.",
    inputSchema: z.object({ cursor: z.number().int().min(0).default(0), filter: z.string().optional(), limit: z.number().int().min(1).max(1000).default(100) }),
  }, async (input) => (await sendAndWaitJson({ type: "get-console-delta", data: input })).response);
}
