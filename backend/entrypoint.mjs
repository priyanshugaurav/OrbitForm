// ============================================================================
// OrbitForm Unified Cloud Gateway & Keep-Alive Runner
// Orchestrates: NanoJS C++ Core (:8787) + MongoDB Bridge (:8789) + Static SPA
// ============================================================================

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const PUBLIC_PORT = parseInt(process.env.PORT || "8080", 10);
const NANOJS_PORT = 8787;
const BRIDGE_PORT = 8789;

console.log("==================================================");
console.log("   OrbitForm Cloud Gateway (Railway / Render)     ");
console.log(`   Public Port: ${PUBLIC_PORT} | Engine: NanoJS (:8787)`);
console.log("==================================================");

// 1. Launch MongoDB Bridge Daemon
console.log("[Process] Launching MongoDB Atlas Bridge on :8789...");
const bridgeProcess = spawn(
  process.execPath,
  [path.join(ROOT_DIR, "backend", "mongo_bridge.mjs")],
  {
    cwd: ROOT_DIR,
    env: { ...process.env, BRIDGE_PORT: String(BRIDGE_PORT) },
    stdio: "inherit"
  }
);

bridgeProcess.on("error", (err) => {
  console.error("[Bridge Error]", err.message);
});

// 2. Locate and Launch NanoJS Binary
let nanojsBin = "nanojs";
const localNanojs = path.join(process.env.HOME || "", ".local", "bin", "nanojs");
if (fs.existsSync("/usr/local/bin/nanojs")) {
  nanojsBin = "/usr/local/bin/nanojs";
} else if (fs.existsSync(localNanojs)) {
  nanojsBin = localNanojs;
}

console.log(`[Process] Launching NanoJS C++ Server using '${nanojsBin}' on :${NANOJS_PORT}...`);
const nanoProcess = spawn(
  nanojsBin,
  [path.join(ROOT_DIR, "backend", "server.mjs")],
  {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      PORT: String(NANOJS_PORT),
      NANOJS_PORT: String(NANOJS_PORT)
    },
    stdio: "inherit"
  }
);

nanoProcess.on("error", (err) => {
  console.error("[NanoJS Process Error]", err.message);
});

// 3. MIME Types for Static Frontend
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf"
};

// 4. Reverse Proxy to NanoJS
function proxyToNanojs(req, res) {
  const options = {
    hostname: "127.0.0.1",
    port: NANOJS_PORT,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: `127.0.0.1:${NANOJS_PORT}`
    }
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (err) => {
    console.error("[Proxy Error to NanoJS]", err.message);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        error: "Bad Gateway",
        message: "NanoJS C++ engine warming up, please retry in 1 second.",
        engine: "NanoJS v1.0.0"
      }));
    }
  });

  req.pipe(proxyReq, { end: true });
}

// 5. Static File Serving
function serveStaticFile(req, res) {
  const parsedUrl = new URL(req.url, `http://localhost:${PUBLIC_PORT}`);
  let pathname = parsedUrl.pathname;
  if (pathname === "/") pathname = "/index.html";

  let filePath = path.join(DIST_DIR, pathname);
  
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }

  if (fs.existsSync(filePath)) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable"
    });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("OrbitForm: Frontend build in progress or not found.");
  }
}

// 6. Main HTTP Gateway Server
const gatewayServer = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || "/";

  // Route API and Form Submissions directly to NanoJS
  if (
    url.startsWith("/submit") ||
    url.startsWith("/api/") ||
    url === "/health"
  ) {
    proxyToNanojs(req, res);
    return;
  }

  // Route all other UI requests to built Vite React frontend
  serveStaticFile(req, res);
});

gatewayServer.listen(PUBLIC_PORT, "0.0.0.0", () => {
  console.log(`[Gateway Ready] Public URL listening on port ${PUBLIC_PORT}`);
  console.log(`  -> API/Forms: http://0.0.0.0:${PUBLIC_PORT}/submit`);
  console.log(`  -> Health:    http://0.0.0.0:${PUBLIC_PORT}/health`);
  console.log(`  -> Frontend:  http://0.0.0.0:${PUBLIC_PORT}/`);
  initKeepAlive();
});

// 7. Anti-Sleep Keep-Alive Runner (Repeated Pings for Render/Railway)
function initKeepAlive() {
  const PING_INTERVAL_MS = 8 * 60 * 1000; // 8 minutes (Render sleeps at 15 mins)

  const candidateUrls = [
    process.env.RENDER_EXTERNAL_URL,
    process.env.SELF_URL,
    process.env.PUBLIC_URL,
    process.env.RAILWAY_STATIC_URL ? `https://${process.env.RAILWAY_STATIC_URL}` : null
  ].filter(Boolean);

  console.log("[Keep-Alive] Engine initialized. Ping interval: 8 minutes.");
  if (candidateUrls.length > 0) {
    console.log(`[Keep-Alive] Target external endpoint: ${candidateUrls[0]}`);
  } else {
    console.log("[Keep-Alive] No RENDER_EXTERNAL_URL / SELF_URL set. Local health ping enabled.");
  }

  async function pingSelf() {
    const urlsToPing = candidateUrls.length > 0
      ? candidateUrls.map((u) => `${u.replace(/\/$/, "")}/health`)
      : [`http://127.0.0.1:${PUBLIC_PORT}/health`];

    for (const target of urlsToPing) {
      try {
        const start = Date.now();
        const res = await fetch(target, { headers: { "User-Agent": "OrbitForm-KeepAlive/2.0" } });
        const latency = Date.now() - start;
        console.log(`[Keep-Alive] Ping ${target} -> Status ${res.status} (${latency}ms) - Instance Active`);
      } catch (err) {
        console.log(`[Keep-Alive] Ping notice for ${target}:`, err.message);
      }
    }
  }

  // Ping once after 15 seconds to verify readiness, then every 8 minutes
  setTimeout(pingSelf, 15000);
  setInterval(pingSelf, PING_INTERVAL_MS);
}

// Clean termination handling
function handleExit() {
  console.log("[Shutdown] Gracefully shutting down OrbitForm engine...");
  try { bridgeProcess.kill(); } catch (e) {}
  try { nanoProcess.kill(); } catch (e) {}
  process.exit(0);
}

process.on("SIGINT", handleExit);
process.on("SIGTERM", handleExit);
