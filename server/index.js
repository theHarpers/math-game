import http from "node:http";
import { createReadStream, readFileSync } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

// Load .env file if present (simple parser, no dependency needed)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../.env");
try {
  const envContent = readFileSync(envPath, "utf8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
} catch {
  // .env file is optional
}

const port = Number(process.env.PORT || 3001);
const databaseUrl = process.env.DATABASE_URL || "postgres://math_game:math_game_dev_password@127.0.0.1:5432/math_game";
const pool = new Pool({ connectionString: databaseUrl });
const distDir = path.resolve(__dirname, "../dist");

await initDb();

http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/health") {
      return json(res, 200, { ok: true });
    }
    if (req.method === "GET" && req.url === "/api/store") {
      const result = await pool.query("select data from app_store where id = $1", ["default"]);
      return json(res, 200, { data: result.rows[0]?.data || null });
    }
    if (req.method === "PUT" && req.url === "/api/store") {
      const body = await readJson(req);
      await pool.query(
        `insert into app_store (id, data, updated_at)
         values ($1, $2, now())
         on conflict (id) do update set data = excluded.data, updated_at = now()`,
        ["default", body.data || null]
      );
      return json(res, 200, { ok: true });
    }
    if (req.method === "GET" || req.method === "HEAD") {
      return serveStatic(req, res);
    }
    return json(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    return json(res, 500, { error: "Internal server error" });
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});

async function initDb() {
  await pool.query(`
    create table if not exists app_store (
      id text primary key,
      data jsonb,
      updated_at timestamptz not null default now()
    )
  `);
}

async function serveStatic(req, res) {
  const pathname = safePathname(req.url || "/");
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.join(distDir, requestedPath);
  const resolved = path.resolve(filePath);
  const fallback = path.join(distDir, "index.html");

  if (!resolved.startsWith(distDir)) return json(res, 403, { error: "Forbidden" });

  try {
    const info = await stat(resolved);
    if (info.isFile()) return streamFile(req, res, resolved);
  } catch {
    // Fall through to SPA fallback.
  }
  return streamFile(req, res, fallback);
}

function safePathname(url) {
  try {
    return decodeURIComponent(new URL(url, "http://localhost").pathname);
  } catch {
    return "/";
  }
}

function streamFile(req, res, filePath) {
  res.writeHead(200, {
    "content-type": contentType(filePath),
    "cache-control": /\/assets\/index-[^/]+\.(js|css)$/.test(filePath) || /\/assets\/[^/]+-[A-Za-z0-9_]{8,}\.(png|jpg|jpeg|svg|webp)$/.test(filePath)
      ? "public, max-age=31536000, immutable"
      : /\/assets\/.*\.(png|jpg|jpeg|svg|webp)$/.test(filePath)
        ? "public, max-age=86400"
        : "no-cache"
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(filePath).pipe(res);
}

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

function json(res, status, data) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        req.destroy();
        reject(new Error("Request too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}
