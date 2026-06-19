<p align="center">
  <img src="docs/banner.svg" alt="Roblox Executor MCP" width="900"/>
</p>

# Roblox Executor MCP Server

An MCP server that allows Agents to interact with a running Roblox game client — execute code, inspect scripts, spy on remotes, and more.

## Dashboard

Roblox Executor MCP includes a local web dashboard at:

```text
http://localhost:16384/
```

Use it to see connected Roblox clients, inspect scripts, run tools, view server logs, configure semantic search, and index games for semantic script search.

## Features

- **Code Execution** — Run Lua code and fetch data from the game client.
- **Script Inspection** — Decompile scripts and search across all sources.
- **Instance Search** — CSS-like selectors and hierarchy trees.
- **Remote Spy** — Intercept, log, block, and ignore Remotes/Bindables via [Cobalt](https://github.com/notpoiu/cobalt).
- **GUI Interaction** — Click buttons and type into text boxes.
- **Structured Inspection** — Inspect instances, attributes, tags, selected properties, and executor capabilities as JSON.
- **State Snapshots** — Capture and diff filtered instance state without repeatedly dumping the full hierarchy.
- **Streaming Diagnostics** — Read console deltas with cursors and wait for property changes.
- **Tracked Execution** — Start, inspect, and cancel background Luau jobs.
- **Session Traces** — Record, inspect, and export MCP dispatch/response sessions.
- **Cross-platform Screenshots** — Capture Roblox windows on Windows, macOS, and supported Linux desktops.
- **Multi-Client** — Connect multiple Roblox clients at once.
- **Primary / Secondary** — Multiple MCP instances auto-coordinate with automatic promotion. Supports remote relaying via `--baseurl`. See [Advanced](docs/advanced.md).

## Tutorial

[![roblox-executor-mcp installation guide](http://img.youtube.com/vi/Tcy5RNf1TRc/0.jpg)](https://youtube.com/watch?v=Tcy5RNf1TRc)

## Prerequisites

- **Node.js** ≥ 18
- **A Roblox executor** that supports `loadstring`, `request`, and (preferably) `WebSocket`

## Quick Start

### 1. Clone the server

```bash
git clone https://github.com/notpoiu/roblox-executor-mcp.git
cd roblox-executor-mcp
```

### 2. Run the harness installer

The installer builds the server, lets you choose AI clients, writes supported MCP configs, and prints the Roblox loader script.

```bash
npm run install:harnesses
```

If your terminal has trouble with the interactive picker, use the plain numbered prompt:

```bash
npm run install:harnesses -- --plain
```

It can also help with:

- cross-machine setup on the same LAN
- copying the Roblox loader to your clipboard
- optional Ollama `embeddinggemma` setup for semantic indexing
- pulling latest repo changes before install/build

To update an existing install later, run:

```bash
npm run update
```

The update command can stop currently running MCP server processes, optionally pull latest changes, and always rebuilds the server.

### Manual setup

If you prefer to configure a client yourself, use the setup guide for your client:

| Client         | Guide                                       |
| -------------- | ------------------------------------------- |
| Cursor         | [Setup Guide](docs/setup-cursor.md)         |
| Claude Desktop | [Setup Guide](docs/setup-claude-desktop.md) |
| Claude Code    | [Setup Guide](docs/setup-claude-code.md)    |
| Codex CLI      | [Setup Guide](docs/setup-codex.md)          |
| Windsurf       | [Setup Guide](docs/setup-windsurf.md)       |
| Antigravity    | [Setup Guide](docs/setup-antigravity.md)    |

### 3. Connect from Roblox

The installer prints this for you. Put it in your executor or Auto Execute:

```lua
local bridgeUrl = getgenv().BridgeURL or "localhost:16384"
local bridgeToken = getgenv().BridgeToken or ""
local tokenQuery = bridgeToken ~= "" and ("?token=" .. game:GetService("HttpService"):UrlEncode(bridgeToken)) or ""
loadstring(game:HttpGet("http://" .. bridgeUrl .. "/script.luau" .. tokenQuery))()
```

**Optional settings** (set before the `loadstring`):

```lua
getgenv().BridgeURL = "10.0.0.4:16384"                  -- default: localhost:16384
getgenv().DisableWebSocket = true                        -- force HTTP polling
getgenv().DisableInitialScriptDecompMapping = true       -- skip initial decompilation
getgenv().BridgeToken = "replace-with-a-long-secret"     -- required for authenticated/LAN bridges
```

The server binds to `127.0.0.1` by default. For LAN use, set both variables before starting it:

```bash
ROBLOX_MCP_HOST=0.0.0.0 ROBLOX_MCP_TOKEN='replace-with-a-long-random-secret' npm start
```

When authentication is enabled, open the dashboard once with `http://localhost:16384/?token=...`; the token is retained in session storage for dashboard API requests.

See [Tool Reference](docs/tools.md) for the complete inspection, execution, recording, remote-analysis, and screenshot tool surface.

After the MCP server starts and Roblox connects, open the dashboard:

```text
http://localhost:16384/
```

## Community

Have a suggestion or need help? Join the [Discord server](https://discord.gg/FJcJMuze7S).

## Security

> **This server allows arbitrary code execution.** Only use with AI clients you trust. It is loopback-only by default; non-loopback binding requires `ROBLOX_MCP_TOKEN`. Do not expose it directly to the internet. For cross-machine setups, prefer a VPN or SSH tunnel. See [Advanced](docs/advanced.md) for details.

## License

[MIT](LICENSE)
