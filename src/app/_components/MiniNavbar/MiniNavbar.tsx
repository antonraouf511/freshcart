"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { signOut, useAuth } from "@/context/AuthContext";

const focusRing =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500/40 focus-visible:ring-offset-2";

export default function MiniNavbar() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const handleSignOut = async () => {
    if (!(await signOut())) return;
    router.refresh();
    router.replace("/login");
  };

  return (
    <div className="hidden border-b border-gray-100 font-[family-name:var(--font-exo)] text-sm font-medium text-gray-500 lg:block">
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <div className="flex h-10 items-center justify-between">
          <div className="flex items-center gap-6 text-gray-500">
            <span className="flex items-center gap-2">
              <Image
                src="/topbar/truck.svg"
                alt=""
                width={15}
                height={12}
              />
              <span>Fast Delivery Nationwide</span>
            </span>
            <span className="flex items-center gap-2">
              <Image src="/topbar/gift.svg" alt="" width={15} height={12} />
              <span>New Arrivals Daily</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-gray-500">
              <a
                href="tel:+18001234567"
                className={`flex items-center gap-1.5 transition-colors hover:text-green-600 ${focusRing}`}
              >
                <Image
                  src="/topbar/phone.svg"
                  alt=""
                  width={15}
                  height={12}
                />
                <span>+1 (800) 123-4567</span>
              </a>
              <a
                href="mailto:support@freshcart.com"
                className={`flex items-center gap-1.5 transition-colors hover:text-green-600 ${focusRing}`}
              >
                <Image
                  src="/topbar/envelope.svg"
                  alt=""
                  width={15}
                  height={12}
                />
                <span>support@freshcart.com</span>
              </a>
            </div>

            <span aria-hidden="true" className="h-4 w-px bg-gray-200" />

            <div className="flex items-center gap-4">
              {isLoading ? null : user ? (
                <>
                  <Link
                    href="/profile"
                    className={`flex items-center gap-1.5 text-gray-600 transition-colors hover:text-green-600 ${focusRing}`}
                  >
                    <Image
                      src="/topbar/user.svg"
                      alt=""
                      width={15}
                      height={12}
                    />
                    <span>{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className={`flex cursor-pointer items-center gap-1.5 text-gray-600 transition-colors hover:text-green-600 ${focusRing}`}
                  >
                    <Image
                      src="/topbar/sign-out.svg"
                      alt=""
                      width={15}
                      height={12}
                    />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`flex items-center gap-1.5 text-gray-600 transition-colors hover:text-green-600 ${focusRing}`}
                  >
                    <Image
                      src="/topbar/user.svg"
                      alt=""
                      width={15}
                      height={12}
                    />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/signup"
                    className={`flex items-center gap-1.5 text-gray-600 transition-colors hover:text-green-600 ${focusRing}`}
                  >
                    <span>Sign Up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
