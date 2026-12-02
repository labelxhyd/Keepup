import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleApiRequest } from "./api.mjs";
import { adminEnabled } from "./auth.mjs";
import { getDb } from "./db.mjs";

const DIST_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = process.env.PORT || 4173;

// Keep the live database outside the app folder so a redeploy cannot replace it.
process.env.DATA_DIR ||= path.join(os.homedir(), "keepup-data");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

getDb();

function serveFile(req, res) {
  let pathname;
  try {
    pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch {
    pathname = "/";
  }
  if (pathname.includes("\0")) pathname = "/";

  let filePath = path.join(DIST_DIR, pathname);
  const inside = filePath.startsWith(DIST_DIR + path.sep);
  const isFile = inside && fs.statSync(filePath, { throwIfNoEntry: false })?.isFile();
  if (!isFile) {
    if (pathname.startsWith("/assets/")) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    filePath = path.join(DIST_DIR, "index.html");
  }

  // Built JS/CSS files have a hash in the name, so they never change.
  const hashed = /[\\/]assets[\\/]index-[\w-]+\.(js|css)$/.test(filePath);
  const html = filePath.endsWith(".html");
  res.setHeader("Content-Type", MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream");
  res.setHeader(
    "Cache-Control",
    hashed ? "public, max-age=31536000, immutable" : html ? "no-cache" : "public, max-age=86400"
  );
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) res.statusCode = 500;
    res.end();
  });
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if ((req.url || "").startsWith("/api/")) void handleApiRequest(req, res);
  else serveFile(req, res);
});

server.listen(PORT, () => {
  console.log(`Keepup running on ${PORT}. Database folder: ${process.env.DATA_DIR}`);
  if (!adminEnabled()) console.warn("Admin is switched off: set ADMIN_PASSWORD (12+ characters) to enable it.");
});
