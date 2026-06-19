import crypto from "node:crypto";
import type { IncomingMessage } from "node:http";
import { BRIDGE_TOKEN } from "../config.js";

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function isAuthorized(req: IncomingMessage, url: URL): boolean {
  if (!BRIDGE_TOKEN) return true;
  const authorization = req.headers.authorization;
  const bearer = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  const candidate = bearer || String(req.headers["x-roblox-mcp-token"] || "") || url.searchParams.get("token") || "";
  return safeEqual(candidate, BRIDGE_TOKEN);
}
