// Serves the finished web build in out/ for a quick look. Not for production.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out"), port = Number(process.env.PORT ?? 4000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json", ".txt": "text/plain" };
createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname), base = path.join(out, path.normalize(url));
  for (const f of base.startsWith(out) ? [url.endsWith("/") ? path.join(base, "index.html") : base, base + ".html"] : []) {
    const body = await readFile(f).catch(() => null);
    if (body) return res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] ?? "application/octet-stream" }).end(body);
  }
  res.writeHead(404).end("Not found");
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
