import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sendAndWaitJson } from "../../factory.js";

export default function register(server: McpServer): void {
  server.registerTool("get-capabilities", {
    title: "Detect Roblox executor capabilities",
    description: "Report which optional executor APIs and transports are available before using dependent tools.",
  }, async () => (await sendAndWaitJson({ type: "get-capabilities", data: {} })).response);
}
