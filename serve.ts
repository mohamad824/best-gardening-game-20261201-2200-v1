// Tiny static server for the game folder, used for local play and screenshots.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const gameDir = join(repoDir, "game");

let port = 8080;
const portFlag = process.argv.indexOf("--port");
if (portFlag >= 0 && process.argv[portFlag + 1]) port = Number(process.argv[portFlag + 1]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === "/") pathname = "/index.html";
    const safePath = normalize(join(gameDir, pathname));
    if (!safePath.startsWith(gameDir)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const body = await readFile(safePath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[extname(safePath)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log("Emberleaf Seasons served on port " + port);
});
