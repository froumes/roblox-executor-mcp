import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import { getSession, listSessions, startSession, stopSession } from "../../../session/recorder.js";
import { DATA_DIR } from "../../../config.js";

const text = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] });

export default function register(server: McpServer): void {
  server.registerTool("start-session-recording", { title: "Start MCP session recording", description: "Record subsequent tool dispatches and responses.", inputSchema: z.object({ name: z.string().default("Roblox session") }) }, async ({ name }) => text(startSession(name)));
  server.registerTool("stop-session-recording", { title: "Stop MCP session recording", description: "Stop and return the active trace." }, async () => text(stopSession() || { error: "No active recording." }));
  server.registerTool("get-session-recording", { title: "Get MCP session recording", description: "Retrieve a recorded trace by ID.", inputSchema: z.object({ id: z.string() }) }, async ({ id }) => text(getSession(id) || { error: "Recording not found." }));
  server.registerTool("list-session-recordings", { title: "List MCP session recordings", description: "List recorded traces and their metadata." }, async () => text(listSessions().map(({ events, ...session }) => ({ ...session, eventCount: events.length }))));
  server.registerTool("export-session-recording", {
    title: "Export MCP session recording",
    description: "Write a recorded trace to the configured MCP data directory as JSON.",
    inputSchema: z.object({ id: z.string(), fileName: z.string().regex(/^[a-zA-Z0-9._-]+$/).optional() }),
  }, async ({ id, fileName }) => {
    const session = getSession(id);
    if (!session) return text({ error: "Recording not found." });
    const directory = path.resolve(DATA_DIR, "sessions");
    fs.mkdirSync(directory, { recursive: true });
    const output = path.join(directory, fileName || `${id}.json`);
    fs.writeFileSync(output, JSON.stringify(session, null, 2));
    return text({ path: output, eventCount: session.events.length });
  });
}
