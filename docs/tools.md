# Tool Reference

## Client And Execution

- `list-clients`, `set-active-client`: inspect and select one connected client. Calls never implicitly broadcast.
- `get-capabilities`: detect optional executor APIs and the active transport.
- `execute`, `execute-file`: schedule Luau without waiting for a value.
- `get-data-by-code`: return Luau-formatted values or structured JSON with `format: "json"`.
- `start-execution-job`, `get-execution-job`, `cancel-execution-job`: manage cancellable background execution.

## Instances And Scripts

- `inspect-instance`: return selected properties, attributes, tags, children, and optional connection counts.
- `search-instances`, `get-descendants-tree`: query or browse the instance hierarchy.
- `snapshot-instances`, `diff-snapshots`: capture named state and compare instance additions, removals, and changes.
- `watch-property`: wait for one property transition with a bounded timeout.
- `get-script-content`, `script-grep`, `semantic-search-scripts`: inspect indexed client scripts.

Script uploads and semantic embeddings are keyed by SHA-256 source hashes. The connector also reuses decompilation results across reconnects when the executor exposes a compatible hashing API.

## Diagnostics And Remotes

- `get-console-output`: read console history.
- `console-subscribe`: read only entries after a returned cursor.
- `ensure-remote-spy`, `get-remote-spy-logs`, `clear-remote-spy-logs`: manage Cobalt capture.
- `export-remote-logs`: return structured captured calls and observed argument types.
- `infer-remote-schemas`: summarize observed argument type counts by remote, method, and direction.
- `block-remote`, `ignore-remote`: control an already captured remote entry.

## Recording And Screenshots

- `start-session-recording`, `stop-session-recording`: bound a trace around MCP dispatches and responses.
- `list-session-recordings`, `get-session-recording`, `export-session-recording`: inspect or save traces under `ROBLOX_MCP_DATA_DIR`.
- `list-roblox-windows`, `screenshot-window`: enumerate and capture windows on Windows and macOS. Linux requires `wmctrl` and ImageMagick `import`.

## Authentication

The bridge listens on `127.0.0.1` by default. Set `ROBLOX_MCP_HOST` to change the bind address. Any non-loopback address requires `ROBLOX_MCP_TOKEN`; the connector must receive the same value through `getgenv().BridgeToken`.

HTTP supports `Authorization: Bearer`, `X-Roblox-MCP-Token`, or the `token` query parameter. WebSocket connections use the query parameter because executor WebSocket implementations do not consistently support custom headers.
