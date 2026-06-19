export const serverStartTime = Date.now();
export const WS_PORT = 16384;
export const BRIDGE_HOST = process.env.ROBLOX_MCP_HOST || "127.0.0.1";
export const BRIDGE_TOKEN = process.env.ROBLOX_MCP_TOKEN || "";
export const DATA_DIR = process.env.ROBLOX_MCP_DATA_DIR || ".roblox-mcp";

export const HTTP_POLL_TIMEOUT = 10000;
export const PROMOTION_JITTER_MAX = 300;
export const TOOL_RESPONSE_TIMEOUT = 15000;

const args = process.argv.slice(2);
const baseUrlIdx = args.indexOf("--baseurl");
export const BASE_URL: string | null =
  baseUrlIdx !== -1 ? (args[baseUrlIdx + 1] ?? null) : null;

const serverNameIdx = args.indexOf("--server-name");
export const SERVER_NAME =
  serverNameIdx !== -1 && args[serverNameIdx + 1]
    ? args[serverNameIdx + 1]
    : process.env.ROBLOX_MCP_SERVER_NAME || "roblox-mcp";

if (BASE_URL) {
  console.error(
    `[Config] --baseurl specified: ${BASE_URL} (will run as secondary relay to this host)`,
  );
}

if (BRIDGE_HOST !== "127.0.0.1" && BRIDGE_HOST !== "localhost" && !BRIDGE_TOKEN) {
  throw new Error("ROBLOX_MCP_TOKEN is required when ROBLOX_MCP_HOST is not loopback.");
}
