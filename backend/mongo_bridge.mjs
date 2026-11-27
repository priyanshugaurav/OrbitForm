// ============================================================================
// OrbitForm MongoDB Bridge - High Speed Atlas Persistence Layer
// Connects NanoJS runtime to MongoDB Atlas via local HTTP interface
// ============================================================================

import http from "node:http";
import fs from "node:fs";
import { MongoClient } from "mongodb";

// 1. Read .env for MONGODB_URI
let MONGODB_URI = process.env.MONGODB_URI || "";
try {
  const envCandidates = [
    "./.env",
    "../.env",
    "/Users/mayankgaurav/Projects/orbitformv2/.env"
  ];
  for (const envPath of envCandidates) {
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, "utf8");
      for (const line of envContent.split("\n")) {
        const trimmed = line.trim();
        if (trimmed.startsWith("MONGODB_URI=")) {
          const val = trimmed.split("=").slice(1).join("=").trim().replace(/^['"]|['"]$/g, "");
          if (val) MONGODB_URI = val;
        }
      }
      if (MONGODB_URI) break;
    }
  }
} catch (e) {}

const BRIDGE_PORT = parseInt(process.env.BRIDGE_PORT || "8789", 10);
const client = MONGODB_URI ? new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 5000 }) : null;
let db = null;
let isConnected = false;

async function connectMongo() {
  try {
    await client.connect();
    db = client.db("orbitform");
    isConnected = true;
    console.log("[MongoDB Bridge] Connected successfully to Atlas database: orbitform");
  } catch (err) {
    console.error("[MongoDB Bridge] Atlas connection warning:", err.message);
    setTimeout(connectMongo, 5000);
  }
}
connectMongo();

function parseBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => { data += chunk; });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${BRIDGE_PORT}`);
  const path = url.pathname;

  // Health
  if (path === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "online", connected: isConnected }));
    return;
  }

  if (!isConnected || !db) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Database connecting..." }));
    return;
  }

  try {
    // 1. Projects
    if (path === "/mongo/projects") {
      if (req.method === "GET") {
        const projects = await db.collection("projects").find({}, { projection: { _id: 0 } }).toArray();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true, projects }));
        return;
      }
      if (req.method === "POST") {
        const body = await parseBody(req);
        if (body.id) {
          await db.collection("projects").updateOne(
            { id: body.id },
            { $set: body },
            { upsert: true }
          );
        } else if (body.accessKey) {
          await db.collection("projects").updateOne(
            { accessKey: body.accessKey },
            { $set: body },
            { upsert: true }
          );
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
        return;
      }
      if (req.method === "DELETE") {
        const body = await parseBody(req);
        if (body.id) {
          await db.collection("projects").deleteOne({ id: body.id });
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
        return;
      }
    }

    // 2. Submissions
    if (path === "/mongo/submissions") {
      if (req.method === "GET") {
        const submissions = await db.collection("submissions").find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true, submissions }));
        return;
      }
      if (req.method === "POST") {
        const body = await parseBody(req);
        if (body.id) {
          await db.collection("submissions").insertOne(body);
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
        return;
      }
      if (req.method === "DELETE") {
        const body = await parseBody(req);
        if (body.id) {
          await db.collection("submissions").deleteOne({ id: body.id });
        } else if (body.all) {
          await db.collection("submissions").deleteMany({});
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
        return;
      }
    }

    // 3. Reset All
    if (path === "/mongo/reset" && req.method === "POST") {
      await db.collection("submissions").deleteMany({});
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true, message: "All submissions reset in MongoDB" }));
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
});

server.listen(BRIDGE_PORT, "127.0.0.1", () => {
  console.log(`[MongoDB Bridge] Running on http://127.0.0.1:${BRIDGE_PORT} connected to Atlas`);
});
