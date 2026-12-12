export const SESSION_COOKIE = "freshcart_session";

export const AUTH_CHANGE_EVENT = "freshcart:auth-change";

const protectedPaths = ["/checkout", "/orders", "/profile", "/wishlist"];

export function isProtectedPath(pathname: string): boolean {
  return protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function loginPath(pathname: string): string {
  return `/login?redirect=${encodeURIComponent(pathname)}`;
}

// Accept only internal destinations handled by the account and cart flows.
export function postLoginPath(search: string): string {
  const path = new URLSearchParams(search).get("redirect");
  if (!path || !/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/i.test(path)) return "/products";
  return path === "/cart" || isProtectedPath(path) ? path : "/products";
}

// Browser state is only a UI hint. The server authenticates every private request.
export const SESSION_EVENT_KEY = "freshcart_session_change";
let revision = 0;
let expiresAt: number | null = null;

export function getSessionRevision() {
  return revision;
}

export function currentSession() {
  return expiresAt ? revision : null;
}

export function sessionExpiry() {
  return expiresAt;
}

export function updateSession(expiry: number | null, broadcast = true) {
  revision++;
  expiresAt = expiry;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  if (broadcast) {
    try {
      localStorage.setItem(SESSION_EVENT_KEY, crypto.randomUUID());
    } catch {
      // The HttpOnly cookie still works when web storage is disabled.
    }
  }
}

export function removeLegacyTokens() {
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      window[storage].removeItem("freshcart_token");
    } catch {
      // Storage may be blocked.
    }
  }
}
