import { NextResponse, type NextRequest } from "next/server";
import { readSession, revokeSession } from "@/lib/session";
import { getApiBaseUrl } from "@/lib/api/client";
import {
  isProtectedPath,
  loginPath,
  SESSION_COOKIE,
} from "@/lib/api/token";


const legacyRedirects: Record<string, string> = {
  "/Cart": "/cart",
  "/Login": "/login",
  "/Signup": "/signup",
  "/register": "/signup",
  // Product URLs need the product id (slug-<24 hex>), so the old fixed slug always returned 404.
  "/ProductDetails": "/products",
  "/product-details": "/products",
};

// Upstream check results, per server instance. The session store is still read on every request,
// so logging out takes effect at once; this only skips repeating the Route API call.
const VERIFY_TTL_MS = 2 * 60 * 1000;
const verified = new Map<string, number>();

async function verifySessionCached(id: string, token: string): Promise<boolean> {
  const now = Date.now();
  const until = verified.get(id);
  if (until && until > now) return true;
  if (verified.size > 5000) {
    for (const [key, expiry] of verified) if (expiry <= now) verified.delete(key);
  }
  const ok = await verifySession(token);
  if (ok) verified.set(id, now + VERIFY_TTL_MS);
  else verified.delete(id);
  return ok;
}

async function verifySession(token: string): Promise<boolean> {
  const response = await fetch(`${getApiBaseUrl()}/users/getMe`, {
    headers: { Authorization: `Bearer ${token}`, token },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if ([400, 401, 403, 404].includes(response.status)) return false;
  if (!response.ok) throw new Error("Session service unavailable.");
  const profile = await response.json();
  return Boolean(profile?.data?._id);
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const destination = legacyRedirects[pathname];

  if (destination) {
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (!isProtectedPath(pathname)) return NextResponse.next();

  const id = request.cookies.get(SESSION_COOKIE)?.value;
  try {
    const session = await readSession(id);
    if (session && id && await verifySessionCached(id, session.token)) {
      const response = NextResponse.next();
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
    if (id) verified.delete(id);
    if (session) await revokeSession(id);
  } catch {
    // A temporary API outage must not sign the user out or expose the page.
    return new NextResponse("Unable to verify your session. Please try again.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "5" },
    });
  }

  const login = new URL(loginPath(pathname), request.url);
  const response = NextResponse.redirect(login, 303);
  response.headers.set("Cache-Control", "private, no-store");
  if (id) response.cookies.delete(SESSION_COOKIE);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
