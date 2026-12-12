import { currentSession, updateSession, getSessionRevision } from "./token";

declare global {
  interface ProcessEnv {
    NEXT_PUBLIC_API_BASE_URL?: string;
  }
}

const DEFAULT_API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export const API_BASE_URL: string =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

const API_ORIGIN = API_BASE_URL.replace(/\/api\/v\d+\/?$/i, "");

/** Returns the base URL for a specific API version (defaults to v1). */
export function getApiBaseUrl(version: 1 | 2 = 1): string {
  return `${API_ORIGIN}/api/v${version}`;
}

export type ApiMethod = "GET" | "POST" | "PUT" | "DELETE";

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload?: unknown, readonly reason = "") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export interface ApiRequestOptions {
  method?: ApiMethod;
  body?: unknown;
  auth?: boolean;
  remember?: boolean;
  /** API version to target; defaults to v1. Cart endpoints require v2. */
  version?: 1 | 2;
}

/** Broadcast so the React auth guard can redirect with the Next.js router. */
export const AUTH_EXPIRED_EVENT = "freshcart:auth-expired";

export function expireSession(): void {
  updateSession(null);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
}

export async function apiFetch<TResponse>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TResponse> {
  const { method = "GET", body, auth = false, version = 1 } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const session = auth ? currentSession() : null;
  const revision = getSessionRevision();
  if (auth && !session) throw new ApiError("Authentication required.", 401);
  const mediated = auth || path.startsWith("/auth/") || path === "/session";
  if (mediated) {
    headers["X-FreshCart"] = "1";
    if (options.remember) headers["X-Remember"] = "1";
  }
  const base = mediated ? `/api/freshcart/v${version}` : getApiBaseUrl(version);

  const init: RequestInit = {
    method,
    headers,
  };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  let response: Response;

  try {
    response = await fetch(base + path, init);
  } catch {
    throw new ApiError("Unable to reach the FreshCart API.", 0);
  }

  let payload: unknown = null;

  if (response.status !== 204) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (response.status === 401 && session) {
    if (revision === getSessionRevision()) expireSession();
    throw new ApiError(SESSION_EXPIRED, 401);
  }

  const result = payload && typeof payload === "object" ? payload : null;
  const failed = result && (
    ("status" in result && /^(error|fail|failed|failure)$/i.test(String(result.status))) ||
    ("success" in result && result.success === false)
  );
  if (!response.ok || failed) {
    const reason = mediated && result && "reason" in result && typeof result.reason === "string" ? result.reason : "";
    throw new ApiError("Request failed.", response.status, payload, reason);
  }
  if (method !== "GET" && response.status !== 204 && !result) {
    throw new ApiError("Missing response.", response.status);
  }
  if (path === "/users/changeMyPassword" && result && "expiresAt" in result &&
      typeof result.expiresAt === "number" && revision === getSessionRevision()) {
    updateSession(result.expiresAt);
  }

  return payload as TResponse;
}

export const SESSION_EXPIRED = "Your session has expired. Please log in again.";

function backendMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  if ("errors" in payload) {
    const issue = Array.isArray(payload.errors) ? payload.errors[0] : payload.errors;
    if (issue && typeof issue === "object" && "msg" in issue && typeof issue.msg === "string") {
      return issue.msg;
    }
  }
  return "message" in payload && typeof payload.message === "string" ? payload.message : "";
}

// Never echo untrusted server text. Even validation errors can contain submitted values.
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 0) return "Unable to connect. Check your connection and try again.";
  if (error.status === 429) return "Too many requests. Please wait and try again.";
  if (error.status >= 500) return "FreshCart is temporarily unavailable. Please try again later.";
  if (error.message === SESSION_EXPIRED) return SESSION_EXPIRED;
  if (error.message === "Authentication required.") return "Please sign in to continue.";

  if (error.reason) return error.reason;
  const reason = backendMessage(error.payload);
  if (/incorrect email or password|invalid credentials/i.test(reason)) return "Incorrect email or password";
  if (/email.*(already|registered|in use|taken)|duplicate.*email/i.test(reason)) return "This email is already registered.";
  if (/reset code|verification code/i.test(reason)) {
    if (/expired/i.test(reason)) return "The verification code is invalid or expired. Request a new code.";
    if (/invalid|incorrect|wrong/i.test(reason)) return "Incorrect verification code.";
  }
  if (/not verified|reset session/i.test(reason)) return "Please request a new reset code and verify it first.";
  if (/password.*(wrong|incorrect)|incorrect.*password|invalid current password|wrong.*password/i.test(reason)) return "Incorrect current password.";
  if (/password.*match/i.test(reason)) return "Passwords do not match.";
  if (/invalid email|valid email|email format/i.test(reason)) return "Please enter a valid email address.";
  if (/invalid phone|valid phone/i.test(reason)) return "Please enter a valid phone number.";
  if (/out of stock|unavailable|no product|product.*not found|insufficient stock/i.test(reason)) return "This product is unavailable.";
  if (/coupon|promo code/i.test(reason)) return "This coupon is invalid or expired.";
  if (/empty cart|cart is empty/i.test(reason)) return "Your cart is empty.";
  if (/already.*review/i.test(reason)) return "You have already reviewed this product.";
  return fallback;
}
