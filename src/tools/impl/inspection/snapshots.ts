import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getActiveClientId, resolveTargetClient } from "../../../bridge/handlers/shared/registry.js";
import { sendAndWaitJson } from "../../factory.js";

const snapshots = new Map<string, unknown>();

function clientKey(name: string): string {
  const clientId = getActiveClientId() || resolveTargetClient()?.clientId || "relay-default";
  return `${clientId}:${name}`;
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function flatten(value: unknown): Map<string, string> {
  const output = new Map<string, string>();
  for (const item of Array.isArray(value) ? value : []) {
    const record = item as Record<string, unknown>;
    const instance = record.instance as Record<string, unknown> | undefined;
    const key = String(instance?.debugId || instance?.path || output.size);
    output.set(key, stable(record));
  }
  return output;
}

export default function register(server: McpServer): void {
  server.registerTool("snapshot-instances", {
    title: "Capture an instance snapshot",
    description: "Capture selected instances, properties, and attributes under a stable name for later comparison.",
    inputSchema: z.object({
      name: z.string().min(1),
      root: z.string().default("game"),
      selector: z.string().optional(),
      properties: z.array(z.string()).optional(),
      limit: z.number().int().min(1).max(5000).default(500),
    }),
  }, async (input) => {
    const result = await sendAndWaitJson({ type: "snapshot-instances", data: input, timeoutMs: 60_000 });
    if (result.data !== undefined) snapshots.set(clientKey(input.name), result.data);
    return result.response;
  });

  server.registerTool("diff-snapshots", {
    title: "Diff two instance snapshots",
    description: "Compare two named snapshots from the active client and report added, removed, and changed instances.",
    inputSchema: z.object({ before: z.string(), after: z.string() }),
  }, async ({ before, after }) => {
    const beforeValue = snapshots.get(clientKey(before));
    const afterValue = snapshots.get(clientKey(after));
    if (beforeValue === undefined || afterValue === undefined) {
      return { content: [{ type: "text" as const, text: "Both named snapshots must exist for the active client." }], isError: true };
    }
    const left = flatten(beforeValue);
    const right = flatten(afterValue);
    const added = [...right.keys()].filter((key) => !left.has(key));
    const removed = [...left.keys()].filter((key) => !right.has(key));
    const changed = [...right.keys()].filter((key) => left.has(key) && left.get(key) !== right.get(key));
    return { content: [{ type: "text" as const, text: JSON.stringify({ added, removed, changed }, null, 2) }] };
  });
}
