import type { IncomingMessage } from "http";

export function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = "";
    let bytes = 0;
    let rejected = false;
    req.on("data", (chunk: Buffer) => {
      if (rejected) return;
      bytes += chunk.length;
      if (bytes > 16 * 1024 * 1024) {
        rejected = true;
        reject(new Error("Request body exceeds 16 MiB limit."));
        return;
      }
      body += chunk.toString();
    });
    req.on("end", () => { if (!rejected) resolve(body); });
    req.on("error", reject);
  });
}

export async function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  const raw = await readBody(req);
  return raw ? (JSON.parse(raw) as T) : ({} as T);
}
