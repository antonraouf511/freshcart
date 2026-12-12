import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Session = {
  token: string;
  expiresAt: number;
  userId: string;
  remember: boolean;
};

const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
// Serverless hosts run many short-lived instances, so a local file cannot hold sessions there.
const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const shared = Boolean(redisUrl || redisToken || serverless);

let configChecked = false;
function storeConfigError(): string | null {
  if (!shared) return null;
  if (!redisUrl || !redisToken) {
    return "Session store not configured: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN" +
      (serverless ? " (required on serverless hosts such as Vercel)." : ".");
  }
  try {
    if (new URL(redisUrl).protocol !== "https:") return "UPSTASH_REDIS_REST_URL must use https://.";
  } catch {
    return "UPSTASH_REDIS_REST_URL is not a valid URL.";
  }
  return null;
}

async function redis(...command: (string | number)[]) {
  const problem = storeConfigError();
  if (problem) {
    // Log once so the deployment logs say exactly what is missing; users only see a generic error.
    if (!configChecked) console.error("[freshcart] " + problem);
    configChecked = true;
    throw new Error(problem);
  }
  if (!redisUrl || !redisToken) throw new Error("Session store not configured.");
  const response = await fetch(redisUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Session store unavailable.");
  const data = await response.json();
  if (data.error) throw new Error("Session operation failed.");
  return data.result;
}

// Single-host fallback shared by Next.js workers, outside the public and synced project trees.
// Load SQLite only on single-host deployments. The project targets Node 20
// types, while this optional built-in ships with newer Node runtimes.
interface SessionDatabase {
  exec(sql: string): void;
  prepare(sql: string): {
    get(...values: (number | string)[]): Record<string, unknown> | undefined;
    run(...values: (number | string)[]): unknown;
  };
}
let db: SessionDatabase | undefined;
function localStore() {
  if (db) return db;
  const sqlite = typeof process.getBuiltinModule === "function"
    ? process.getBuiltinModule("node:sqlite") as
      { DatabaseSync: new (path: string) => SessionDatabase } | undefined
    : undefined;
  if (!sqlite) {
    const problem = `Local session store needs Node 22.13+ (running ${process.version}). ` +
      "Upgrade Node or set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.";
    console.error("[freshcart] " + problem);
    throw new Error(problem);
  }
  const folder = join(tmpdir(), "freshcart-sessions");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const connection = new sqlite.DatabaseSync(join(folder, "sessions.sqlite"));
  connection.exec(`PRAGMA busy_timeout = 3000;
    PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS sessions (key TEXT PRIMARY KEY, data TEXT, expires INTEGER);
    CREATE INDEX IF NOT EXISTS expiry ON sessions(expires);
    CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER, reset INTEGER);`);
  db = connection;
  return connection;
}

const SHORT_SESSION_MS = 12 * 60 * 60 * 1000;

function key(id: string) {
  return "freshcart:session:" + createHash("sha256").update(id).digest("hex");
}

export async function readSession(id?: string): Promise<Session | null> {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  const raw = shared
    ? await redis("GET", key(id))
    : localStore().prepare("SELECT data FROM sessions WHERE key = ?").get(key(id))?.data;
  if (typeof raw !== "string") return null;
  const session: Session = JSON.parse(raw);
  if (session.expiresAt > Date.now()) return session;
  await revokeSession(id);
  return null;
}

export async function revokeSession(id?: string) {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return;
  if (shared) await redis("DEL", key(id));
  else localStore().prepare("DELETE FROM sessions WHERE key = ?").run(key(id));
}

export async function createSession(token: string, remember: boolean, userId?: string) {
  const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  userId = userId ?? claims.id ?? claims.sub;
  const tokenExpiry = Number(claims.exp) * 1000;
  if (!Number.isSafeInteger(tokenExpiry) || tokenExpiry <= Date.now() || !userId) {
    throw new Error("Invalid upstream session.");
  }
  // Without "Keep me signed in" the cookie is a browser-session cookie, but browsers that restore
  // tabs keep those alive, so the server ends the session itself after a short time.
  const expiresAt = remember ? tokenExpiry : Math.min(tokenExpiry, Date.now() + SHORT_SESSION_MS);

  const id = randomBytes(32).toString("hex");
  const data = JSON.stringify({ token, expiresAt, userId, remember });
  if (shared) {
    await redis("SET", key(id), data, "PXAT", expiresAt);
  } else {
    const store = localStore();
    store.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
    store.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(key(id), data, expiresAt);
  }
  return { id, expiresAt };
}

/**
 * Fixed-window rate limit. Counts one attempt against `bucket` and reports whether it is allowed.
 * Bucket names are hashed so emails and IPs are never stored in plain text.
 */
export async function hitLimit(bucket: string, limit: number, windowMs: number) {
  const k = "freshcart:limit:" + createHash("sha256").update(bucket).digest("hex");
  const now = Date.now();
  let count: number;
  let reset: number;
  if (shared) {
    await redis("SET", k, 0, "PX", windowMs, "NX");
    count = Number(await redis("INCR", k));
    const ttl = Number(await redis("PTTL", k));
    if (ttl < 0) await redis("PEXPIRE", k, windowMs);
    reset = now + (ttl > 0 ? ttl : windowMs);
  } else {
    const store = localStore();
    const row = store.prepare("SELECT count, reset FROM limits WHERE key = ?").get(k);
    if (!row || Number(row.reset) <= now) {
      count = 1;
      reset = now + windowMs;
      store.prepare("INSERT OR REPLACE INTO limits VALUES (?, ?, ?)").run(k, count, reset);
      store.prepare("DELETE FROM limits WHERE reset <= ?").run(now);
    } else {
      count = Number(row.count) + 1;
      reset = Number(row.reset);
      store.prepare("UPDATE limits SET count = ? WHERE key = ?").run(count, k);
    }
  }
  return { ok: count <= limit, retryAfter: Math.max(1, Math.ceil((reset - now) / 1000)) };
}

/** Forget a bucket, e.g. the per-email login counter after a successful sign-in. */
export async function clearLimit(bucket: string) {
  const k = "freshcart:limit:" + createHash("sha256").update(bucket).digest("hex");
  if (shared) await redis("DEL", k);
  else localStore().prepare("DELETE FROM limits WHERE key = ?").run(k);
}
