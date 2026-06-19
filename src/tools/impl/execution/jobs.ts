import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { sendAndWaitJson } from "../../factory.js";
import { threadContextSchema } from "../../schemas.js";

export default function register(server: McpServer): void {
  server.registerTool("start-execution-job", {
    title: "Start cancellable Luau execution", description: "Start Luau in a tracked background job and return its job ID.",
    inputSchema: z.object({ code: z.string(), threadContext: threadContextSchema }),
  }, async ({ code, threadContext }) => (await sendAndWaitJson({ type: "start-execution-job", data: { source: `setthreadidentity(${threadContext})\n${code}` } })).response);
  server.registerTool("get-execution-job", {
    title: "Get Luau execution job", description: "Get status, timing, result, or error for an execution job.",
    inputSchema: z.object({ jobId: z.string() }),
  }, async (input) => (await sendAndWaitJson({ type: "get-execution-job", data: input })).response);
  server.registerTool("cancel-execution-job", {
    title: "Cancel Luau execution job", description: "Mark a running job cancelled so late results are discarded.",
    inputSchema: z.object({ jobId: z.string() }),
  }, async (input) => (await sendAndWaitJson({ type: "cancel-execution-job", data: input })).response);
}
