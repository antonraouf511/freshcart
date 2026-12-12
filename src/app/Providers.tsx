"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ToastContainer } from "react-toastify";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AUTH_EXPIRED_EVENT, SESSION_EXPIRED } from "@/lib/api/client";
import { notify } from "@/lib/notifications";
import { isProtectedPath, loginPath } from "@/lib/api/token";

function AuthSessionGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoading, isAuthenticated, failed } = useAuth();
  const protectedPage = isProtectedPath(pathname);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && protectedPage && !failed) {
      router.replace(loginPath(pathname));
    }
  }, [isAuthenticated, isLoading, failed, pathname, protectedPage, router]);

  useEffect(() => {
    const handleExpired = () => {
      notify.warning(SESSION_EXPIRED);
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  // Also gate cached client navigations and tabs without a local session.
  if (protectedPage && !isAuthenticated) {
    if (isLoading || !failed) return null;
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-16">
        <p>Could not verify your session.</p>
        <button type="button" onClick={() => window.location.reload()} className="cursor-pointer font-semibold text-green-700">
          Retry
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ToastContainer
        position="top-right"
        theme="light"
        autoClose={4000}
        closeOnClick
        limit={3}
        aria-label="Notifications (Alt+T)"
        toastClassName="font-medium leading-6 focus-visible:outline-2 focus-visible:outline-green-700 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-green-700"
      />
      <CartProvider>
        <WishlistProvider>
          <AuthSessionGuard>{children}</AuthSessionGuard>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
