import { NextRequest, NextResponse } from "next/server";
import { ApiError, getApiBaseUrl, getApiErrorMessage } from "@/lib/api/client";
import { SESSION_COOKIE } from "@/lib/api/token";
import { clearLimit, createSession, hitLimit, readSession, revokeSession } from "@/lib/session";

const publicAuth = /^(POST v1\/auth\/(signin|signup|forgotPasswords|verifyResetCode)|PUT v1\/auth\/resetPassword)$/;
const allowed = [
  /^GET v1\/(users\/getMe|auth\/verifyToken|wishlist|addresses(\/[a-f0-9]{24})?|orders\/user\/[a-f0-9]{24})$/,
  /^PUT v1\/users\/(updateMe|changeMyPassword)$/,
  /^POST v1\/(wishlist|addresses|products\/[a-f0-9]{24}\/reviews|orders\/checkout-session\/[a-f0-9]{24})$/,
  /^DELETE v1\/(wishlist|addresses)\/[a-f0-9]{24}$/,
  /^(PUT|DELETE) v1\/reviews\/[a-f0-9]{24}$/,
  /^(GET|POST|DELETE) v2\/cart$/,
  /^(PUT|DELETE) v2\/cart\/[a-f0-9]{24}$/,
  /^PUT v2\/cart\/applyCoupon$/,
  /^POST v2\/orders\/[a-f0-9]{24}$/,
];

// Public site URL for the payment return link. Without it the request's Host header is used.
const appOrigin = (() => {
  const value = process.env.APP_URL?.trim();
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    console.error("[freshcart] APP_URL is not a valid URL; falling back to the request host.");
    return null;
  }
})();

function isTrustedCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

const MINUTE = 60_000;
// Attempts allowed per window. Counted per client IP, per email address (when the body has one),
// per signed-in user, and across all clients (`global`, for endpoints that cannot be tied to an email).
const limits: Record<string, { window: number; ip: number; email?: number; user?: number; global?: number }> = {
  "v1/auth/signin": { window: 15 * MINUTE, ip: 20, email: 8 },
  "v1/auth/signup": { window: 60 * MINUTE, ip: 5 },
  "v1/auth/forgotPasswords": { window: 15 * MINUTE, ip: 5, email: 3 },
  // The reset code is not tied to an email upstream, so it is also capped across all clients.
  // 6-digit codes give 1,000,000 guesses; 100 per 15 minutes keeps a full sweep impractical.
  "v1/auth/verifyResetCode": { window: 15 * MINUTE, ip: 10, email: 5, global: 100 },
  "v1/auth/resetPassword": { window: 15 * MINUTE, ip: 5, email: 5 },
  "v1/users/changeMyPassword": { window: 15 * MINUTE, ip: 20, user: 5 },
};

// Largest JSON body the gateway accepts. Every real request here is well under 2 KB.
const MAX_BODY_BYTES = 16 * 1024;

// Only these fields are forwarded upstream for account endpoints, so extra fields
// (for example "role") can never be smuggled in.
const bodyFields: Record<string, string[]> = {
  "v1/auth/signin": ["email", "password"],
  "v1/auth/signup": ["name", "email", "password", "rePassword", "phone"],
  "v1/auth/forgotPasswords": ["email"],
  "v1/auth/verifyResetCode": ["resetCode"],
  "v1/auth/resetPassword": ["email", "newPassword"],
  "v1/users/updateMe": ["name", "email", "phone"],
  "v1/users/changeMyPassword": ["currentPassword", "password", "rePassword"],
};

// Number of reverse proxies in front of the app that append to X-Forwarded-For (Vercel: 1,
// nginx/Cloudflare: 1 or 2). With 0 the header is ignored, because anyone can forge it.
const trustedHops = (() => {
  const configured = Number(process.env.TRUSTED_PROXY_HOPS);
  if (process.env.TRUSTED_PROXY_HOPS?.trim() && Number.isInteger(configured) && configured >= 0) return configured;
  return process.env.VERCEL ? 1 : 0;
})();

function clientIp(request: NextRequest): string | null {
  if (trustedHops === 0) return null;
  // The entries a trusted proxy added are on the right; anything to their left is client-supplied.
  const parts = (request.headers.get("x-forwarded-for") ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  return parts[parts.length - trustedHops] || null;
}

async function checkLimits(request: NextRequest, path: string, body: unknown, userId?: string) {
  const rule = limits[path];
  if (!rule) return null;
  const ip = clientIp(request);
  // Without a trusted IP every client would share one bucket, so that bucket is made 10x larger:
  // it still stops floods, while the email, user and global buckets do the precise work.
  const buckets: [string, number][] = [[`ip:${path}:${ip ?? "unknown"}`, ip ? rule.ip : rule.ip * 10]];
  const email = body && typeof body === "object" && "email" in body && typeof body.email === "string"
    ? body.email.trim().toLowerCase() : "";
  if (rule.email && email) buckets.push([`email:${path}:${email}`, rule.email]);
  if (rule.user && userId) buckets.push([`user:${path}:${userId}`, rule.user]);
  if (rule.global) buckets.push([`global:${path}`, rule.global]);
  for (const [bucket, max] of buckets) {
    const result = await hitLimit(bucket, max, rule.window);
    if (!result.ok) {
      const response = reply({ reason: "Too many attempts. Please wait and try again." }, 429);
      response.headers.set("Retry-After", String(result.retryAfter));
      return response;
    }
  }
  return null;
}

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function clearCookie(status: number) {
  const response = reply({ expiresAt: null }, status);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

async function handle(request: NextRequest) {
  const { method, headers } = request;
  // NextURL normalizes loopback addresses. Match the browser's actual Host.
  const origin = request.nextUrl.protocol + "//" + headers.get("host");
  // Behind a TLS-terminating proxy the request can look like http://, so the configured public
  // origin (APP_URL) is accepted as well. A browser cannot forge either Origin or Host.
  const requestOrigin = headers.get("origin");
  const originOk = requestOrigin !== null && (requestOrigin === origin || requestOrigin === appOrigin);
  if (headers.get("x-freshcart") !== "1" || (method !== "GET" && !originOk)) {
    return reply({}, 403);
  }

  const path = request.nextUrl.pathname.slice("/api/freshcart/".length);
  const operation = method + " " + path;
  const id = request.cookies.get(SESSION_COOKIE)?.value;
  if (operation === "DELETE v1/session") {
    await revokeSession(id);
    return clearCookie(200);
  }
  if (operation === "GET v1/session") {
    const current = await readSession(id);
    if (id && !current) return clearCookie(200);
    return reply({ expiresAt: current?.expiresAt ?? null });
  }
  const isPublic = publicAuth.test(operation);
  if (!isPublic && !allowed.some((rule) => rule.test(operation))) return reply({}, 404);

  const session = isPublic ? null : await readSession(id);
  if (!isPublic && !session) return reply({}, 401);
  if (path.startsWith("v1/orders/user/") && path.split("/").at(-1) !== session?.userId) {
    return reply({}, 403);
  }

  const upstream = new URL(getApiBaseUrl(path.startsWith("v2/") ? 2 : 1) + path.slice(2));
  if (path.startsWith("v1/orders/checkout-session/")) {
    upstream.searchParams.set("url", (appOrigin ?? origin) + "/orders");
  }

  const options: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(session && { Authorization: `Bearer ${session.token}`, token: session.token }),
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  };
  let body: unknown = null;
  if (method === "POST" || method === "PUT") {
    if (!headers.get("content-type")?.startsWith("application/json")) return reply({}, 415);
    if (Number(headers.get("content-length")) > MAX_BODY_BYTES) return reply({}, 413);
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return reply({}, 413);
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply({}, 400);
    const fields = bodyFields[path];
    if (fields) {
      body = Object.fromEntries(Object.entries(body).filter(([name]) => fields.includes(name)));
    }
    options.body = JSON.stringify(body);
  }
  const limited = await checkLimits(request, path, body, session?.userId);
  if (limited) return limited;

  const result = await fetch(upstream, options);
  if (result.status === 204) return new NextResponse(null, { status: 204 });
  const data = await result.json();
  if (!result.ok || data?.success === false || /^(error|fail|failed|failure)$/i.test(data?.status)) {
    const status = result.ok ? 400 : result.status;
    const reason = getApiErrorMessage(new ApiError("Request failed", status, data), "");
    const wrongPassword = path === "v1/users/changeMyPassword" && reason === "Incorrect current password.";
    if (session && status === 401 && !wrongPassword) await revokeSession(id);
    return reply({ reason }, wrongPassword ? 400 : status);
  }

  const login = path === "v1/auth/signin" || path === "v1/auth/signup";
  if (path === "v1/auth/signin" && body && typeof body === "object" && "email" in body &&
      typeof body.email === "string") {
    // A successful sign-in resets that account's failed-attempt counter.
    await clearLimit(`email:${path}:${body.email.trim().toLowerCase()}`);
  }
  if (path === "v1/users/changeMyPassword" && session) {
    await clearLimit(`user:${path}:${session.userId}`);
  }
  if (login || (path === "v1/users/changeMyPassword" && data?.token)) {
    if (typeof data?.token !== "string") return reply({}, 502);
    const remember = session?.remember ?? headers.get("x-remember") === "1";
    const next = await createSession(data.token, remember, session?.userId ?? data.user?._id);
    await revokeSession(id);
    const response = reply({ expiresAt: next.expiresAt });
    response.cookies.set(SESSION_COOKIE, next.id, {
      path: "/", httpOnly: true, sameSite: "lax",
      // Behind a TLS-terminating proxy the request can look like http://, so never rely on that in production.
      secure: process.env.NODE_ENV === "production" || request.nextUrl.protocol === "https:",
      priority: "high",
      expires: remember ? new Date(next.expiresAt) : undefined,
    });
    return response;
  }
  if (isPublic || path === "v1/auth/verifyToken" || path === "v1/users/changeMyPassword") {
    return reply({ success: true });
  }
  if (path.startsWith("v1/orders/checkout-session/") && !isTrustedCheckoutUrl(data?.session?.url)) {
    console.error("[freshcart] checkout session returned an unexpected payment URL.");
    return reply({ reason: "Could not start online checkout. Please try again." }, 502);
  }
  // Do not relay upstream cookies, credentials or private user fields.
  const clean = JSON.stringify(data, (key, value) =>
    /token|password|authorization|resetcode|secret/i.test(key) || value === session?.token
      ? undefined : value,
  );
  return reply(JSON.parse(clean));
}

async function gateway(request: NextRequest) {
  try {
    return await handle(request);
  } catch (error) {
    // Server log only: the browser gets a generic error.
    console.error("[freshcart] gateway error:", error instanceof Error ? error.message : "unknown");
    return reply({}, 502);
  }
}

export { gateway as GET, gateway as POST, gateway as PUT, gateway as DELETE };
