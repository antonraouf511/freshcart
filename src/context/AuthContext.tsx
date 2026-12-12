"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { api } from "@/lib/api/services";
import { apiFetch, expireSession } from "@/lib/api/client";
import { notify } from "@/lib/notifications";
import type { ApiUserProfile } from "@/lib/api/types";
import {
  AUTH_CHANGE_EVENT,
  SESSION_EVENT_KEY,
  updateSession,
  currentSession,
  removeLegacyTokens,
  sessionExpiry,
} from "@/lib/api/token";

interface AuthContextType {
  user: ApiUserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  failed?: boolean;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export async function signOut() {
  try {
    await apiFetch("/session", { method: "DELETE" });
    updateSession(null);
    notify.success("Logged out successfully.");
  } catch {
    notify.error("Could not sign out. Please retry.");
    return false;
  }
  return true;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{
    user: ApiUserProfile | null;
    isLoading: boolean;
    failed?: boolean;
  }>({ user: null, isLoading: true });
  const requestId = useRef(0);
  const expirationTimer = useRef<number | undefined>(undefined);

  const refetchUser = useCallback(async () => {
    const id = ++requestId.current;
    window.clearTimeout(expirationTimer.current);
    const revision = currentSession();
    if (!revision) {
      setSession({ user: null, isLoading: false });
      return;
    }

    const isCurrentSession = () => requestId.current === id && currentSession() === revision;
    const expiresAt = sessionExpiry();
    if (expiresAt !== null) {
      if (expiresAt <= Date.now()) {
        expireSession();
        return;
      }
      const scheduleExpiration = () => {
        if (!isCurrentSession()) return;
        const remaining = expiresAt - Date.now();
        if (remaining <= 0) {
          expireSession();
        } else {
          expirationTimer.current = window.setTimeout(
            scheduleExpiration,
            Math.min(remaining, 2_147_483_647),
          );
        }
      };
      scheduleExpiration();
    }

    setSession({ user: null, isLoading: true });
    try {
      const user = await api.auth.getMe();
      if (isCurrentSession()) setSession({ user, isLoading: false });
    } catch {
      if (isCurrentSession()) setSession({ user: null, isLoading: false, failed: true });
    }
  }, []);

  useEffect(() => {
    const invalidateRequest = () => {
      ++requestId.current;
      window.clearTimeout(expirationTimer.current);
    };
    const handleAuthChange = () => {
      window.clearTimeout(initialFetch);
      void refetchUser();
    };

    const restore = async () => {
      const id = ++requestId.current;
      try {
        const result = await apiFetch<{ expiresAt: number | null }>("/session");
        if (requestId.current === id) updateSession(result.expiresAt, false);
      } catch {
        if (requestId.current === id) setSession({ user: null, isLoading: false, failed: true });
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_EVENT_KEY) void restore();
    };

    removeLegacyTokens();
    const initialFetch = window.setTimeout(restore, 0);
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      invalidateRequest();
      window.clearTimeout(initialFetch);
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [refetchUser]);

  return (
    <AuthContext.Provider
      value={{
        ...session,
        isAuthenticated: Boolean(session.user),
        refetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
