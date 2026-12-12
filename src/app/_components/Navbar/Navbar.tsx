"use client";

import { notify } from "@/lib/notifications";
import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import { signOut, useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

const categoryLinks = [
  { href: "/categories", label: "All Categories" },
  {
    href: "/products?category=6439d2d167d9aa4ca970649f",
    label: "Electronics",
  },
  {
    href: "/products?category=6439d58a0049ad0b52b9003f",
    label: "Women's Fashion",
  },
  {
    href: "/products?category=6439d5b90049ad0b52b90048",
    label: "Men's Fashion",
  },
  {
    href: "/products?category=6439d30b67d9aa4ca97064b1",
    label: "Beauty & Health",
  },
];

const mobileNavLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500/40 focus-visible:ring-offset-2";

type IconProps = {
  className?: string;
};

function SearchIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 18 15"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M13.5 5.85C13.5 7.14094 13.0809 8.33344 12.375 9.30094L15.9356 12.8644C16.2872 13.2159 16.2872 13.7869 15.9356 14.1384C15.5841 14.49 15.0131 14.49 14.6616 14.1384L11.1009 10.575C10.1334 11.2809 8.94094 11.7 7.65 11.7C4.41844 11.7 1.8 9.08156 1.8 5.85C1.8 2.61844 4.41844 0 7.65 0C10.8816 0 13.5 2.61844 13.5 5.85ZM7.65 9.9C8.18185 9.9 8.7085 9.79524 9.19987 9.59171C9.69124 9.38818 10.1377 9.08986 10.5138 8.71378C10.8899 8.3377 11.1882 7.89124 11.3917 7.39987C11.5952 6.9085 11.7 6.38185 11.7 5.85C11.7 5.31815 11.5952 4.7915 11.3917 4.30013C11.1882 3.80876 10.8899 3.36229 10.5138 2.98622C10.1377 2.61014 9.69124 2.31182 9.19987 2.10829C8.7085 1.90476 8.18185 1.8 7.65 1.8C7.11815 1.8 6.5915 1.90476 6.10013 2.10829C5.60876 2.31182 5.16229 2.61014 4.78622 2.98622C4.41014 3.36229 4.11182 3.80876 3.90829 4.30013C3.70476 4.7915 3.6 5.31815 3.6 5.85C3.6 6.38185 3.70476 6.9085 3.90829 7.39987C4.11182 7.89124 4.41014 8.3377 4.78622 8.71378C5.16229 9.08986 5.60876 9.38818 6.10013 9.59171C6.5915 9.79524 7.11815 9.9 7.65 9.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ChevronIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 13 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.80859 7.94141C6.05273 8.18555 6.44922 8.18555 6.69336 7.94141L10.4434 4.19141C10.6875 3.94727 10.6875 3.55078 10.4434 3.30664C10.1992 3.0625 9.80273 3.0625 9.55859 3.30664L6.25 6.61523L2.94141 3.30859C2.69727 3.06445 2.30078 3.06445 2.05664 3.30859C1.8125 3.55273 1.8125 3.94922 2.05664 4.19336L5.80664 7.94336L5.80859 7.94141Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SupportIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10 2C7.53125 2 5.47813 3.79062 5.07188 6.14687C5.3625 6.05312 5.675 6 6 6H6.5C7.32812 6 8 6.67188 8 7.5V10.5C8 11.3281 7.32812 12 6.5 12H6C4.34375 12 3 10.6562 3 9V7C3 3.13438 6.13438 0 10 0C13.8656 0 17 3.13438 17 7V12.2531C17 14.325 15.3188 16.0031 13.2469 16.0031L10.5 16H9.5C8.67188 16 8 15.3281 8 14.5C8 13.6719 8.67188 13 9.5 13H10.5C11.3281 13 12 13.6719 12 14.5H13.25C14.4937 14.5 15.5 13.4937 15.5 12.25V11.5969C15.0594 11.8531 14.5469 11.9969 14 11.9969H13.5C12.6719 11.9969 12 11.325 12 10.4969V7.49687C12 6.66875 12.6719 5.99687 13.5 5.99687H14C14.325 5.99687 14.6344 6.04688 14.9281 6.14375C14.5219 3.79063 12.4719 1.99688 10 1.99688V2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function HeartIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 25 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M17.3008 3.125C16.2344 3.125 15.2305 3.63672 14.6055 4.5L13.2617 6.35938C13.0859 6.60156 12.8047 6.74609 12.5039 6.74609C12.2031 6.74609 11.9219 6.60156 11.7461 6.35938L10.4023 4.5C9.77734 3.63672 8.77344 3.125 7.70703 3.125C5.87109 3.125 4.38281 4.61328 4.38281 6.44922C4.38281 8.39844 5.63281 10.293 7.04297 12.0078C8.64844 13.9609 10.6133 15.6797 11.9609 16.707C12.0859 16.8008 12.2695 16.8711 12.5078 16.8711C12.7461 16.8711 12.9297 16.8008 13.0547 16.707C14.4023 15.6797 16.3672 13.957 17.9727 12.0078C19.3867 10.293 20.6328 8.39844 20.6328 6.44922C20.6328 4.61328 19.1445 3.125 17.3086 3.125H17.3008ZM13.0859 3.40234C14.0625 2.05078 15.6328 1.25 17.3008 1.25C20.1719 1.25 22.5 3.57813 22.5 6.44922C22.5 9.12891 20.8242 11.4844 19.4102 13.1992C17.6875 15.293 15.6094 17.1094 14.1836 18.1953C13.7031 18.5625 13.1094 18.7461 12.5 18.7461C11.8906 18.7461 11.2969 18.5625 10.8164 18.1953C9.39062 17.1094 7.3125 15.293 5.58984 13.2031C4.17578 11.4883 2.5 9.12891 2.5 6.44922C2.5 3.57813 4.82813 1.25 7.69922 1.25C9.36719 1.25 10.9375 2.05078 11.9141 3.40234L12.5 4.21094L13.0859 3.40234Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CartIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 25 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0.9375 0C0.417969 0 0 0.417969 0 0.9375C0 1.45703 0.417969 1.875 0.9375 1.875H2.70703C2.85938 1.875 2.98828 1.98438 3.01562 2.13281L5.05078 13.3164C5.29297 14.6523 6.45703 15.625 7.81641 15.625H17.8125C18.332 15.625 18.75 15.207 18.75 14.6875C18.75 14.168 18.332 13.75 17.8125 13.75H7.81641C7.36328 13.75 6.97656 13.4258 6.89453 12.9805L6.69531 11.875H18.5547C19.7578 11.875 20.7891 11.0195 21.0117 9.83594L22.2227 3.35547C22.3672 2.58594 21.7773 1.875 20.9922 1.875H4.87109L4.85547 1.79688C4.66797 0.757812 3.76172 0 2.70312 0H0.9375ZM8.125 20.625C8.62228 20.625 9.09919 20.4275 9.45083 20.0758C9.80246 19.7242 10 19.2473 10 18.75C10 18.2527 9.80246 17.7758 9.45083 17.4242C9.09919 17.0725 8.62228 16.875 8.125 16.875C7.62772 16.875 7.15081 17.0725 6.79917 17.4242C6.44754 17.7758 6.25 18.2527 6.25 18.75C6.25 19.2473 6.44754 19.7242 6.79917 20.0758C7.15081 20.4275 7.62772 20.625 8.125 20.625ZM16.875 20.625C17.3723 20.625 17.8492 20.4275 18.2008 20.0758C18.5525 19.7242 18.75 19.2473 18.75 18.75C18.75 18.2527 18.5525 17.7758 18.2008 17.4242C17.8492 17.0725 17.3723 16.875 16.875 16.875C16.3777 16.875 15.9008 17.0725 15.5492 17.4242C15.1975 17.7758 15 18.2527 15 18.75C15 19.2473 15.1975 19.7242 15.5492 20.0758C15.9008 20.4275 16.3777 20.625 16.875 20.625Z"
        fill="currentColor"
      />
    </svg>
  );
}

function AccountIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 25 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.125 16.25V6.25H21.875V16.25C21.875 16.5938 21.5938 16.875 21.25 16.875H13.75C13.75 15.1484 12.3516 13.75 10.625 13.75H8.125C6.39844 13.75 5 15.1484 5 16.875H3.75C3.40625 16.875 3.125 16.5938 3.125 16.25ZM3.75 1.25C2.37109 1.25 1.25 2.37109 1.25 3.75V16.25C1.25 17.6289 2.37109 18.75 3.75 18.75H21.25C22.6289 18.75 23.75 17.6289 23.75 16.25V3.75C23.75 2.37109 22.6289 1.25 21.25 1.25H3.75ZM9.375 12.1875C9.95516 12.1875 10.5116 11.957 10.9218 11.5468C11.332 11.1366 11.5625 10.5802 11.5625 10C11.5625 9.41984 11.332 8.86344 10.9218 8.4532C10.5116 8.04297 9.95516 7.8125 9.375 7.8125C8.79484 7.8125 8.23844 8.04297 7.8282 8.4532C7.41797 8.86344 7.1875 9.41984 7.1875 10C7.1875 10.5802 7.41797 11.1366 7.8282 11.5468C8.23844 11.957 8.79484 12.1875 9.375 12.1875ZM15.9375 8.125C15.418 8.125 15 8.54297 15 9.0625C15 9.58203 15.418 10 15.9375 10H19.0625C19.582 10 20 9.58203 20 9.0625C20 8.54297 19.582 8.125 19.0625 8.125H15.9375ZM15.9375 11.875C15.418 11.875 15 12.293 15 12.8125C15 13.332 15.418 13.75 15.9375 13.75H19.0625C19.582 13.75 20 13.332 20 12.8125C20 12.293 19.582 11.875 19.0625 11.875H15.9375Z"
        fill="currentColor"
      />
    </svg>
  );
}

function MenuIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 3C3 2.44687 3.44687 2 4 2H16C16.5531 2 17 2.44687 17 3C17 3.55313 16.5531 4 16 4H4C3.44687 4 3 3.55313 3 3ZM3 8C3 7.44688 3.44687 7 4 7H16C16.5531 7 17 7.44688 17 8C17 8.55312 16.5531 9 16 9H4C3.44687 9 3 8.55312 3 8ZM17 13C17 13.5531 16.5531 14 16 14H4C3.44687 14 3 13.5531 3 13C3 12.4469 3.44687 12 4 12H16C16.5531 12 17 12.4469 17 13Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CloseIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 384 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { user, isLoading } = useAuth();
  const { totalItems } = useCart();

  const handleClose = () => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  const handleSignOut = async () => {
    if (!(await signOut())) return;
    router.refresh();
    handleClose();
    router.replace("/login");
  };

  useEffect(() => {
    if (!isMenuOpen) return;

    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;

    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white font-[family-name:var(--font-exo)] font-medium shadow-sm">
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-[72px] lg:gap-8">
          <Link
            href="/"
            aria-label="FreshCart home"
            className={`shrink-0 ${focusRing}`}
          >
            <Image
              src="/navbar/freshcart-logo.svg"
              alt="FreshCart"
              width={166}
              height={32}
              priority
              className="h-6 w-auto lg:h-8"
            />
          </Link>

          <Form
            role="search"
            action="/products/search"
            className="hidden max-w-2xl flex-1 lg:flex"
          >
            <div className="relative w-full">
              <label htmlFor="navbar-search" className="sr-only">
                Search products
              </label>
              <input
                id="navbar-search"
                name="q"
                type="text"
                placeholder="Search for products, brands and more..."
                className="w-full rounded-full border border-gray-200 bg-gray-50/50 px-5 py-3 pr-12 text-sm text-gray-700 transition-all placeholder:text-gray-700/50 focus:border-green-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
              <button
                type="submit"
                aria-label="Search"
                className={`absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-green-600 text-white transition-colors hover:bg-green-700 ${focusRing}`}
              >
                <SearchIcon className="h-[15px] w-[18px]" />
              </button>
            </div>
          </Form>

          <nav
            className="hidden items-center gap-6 xl:flex"
            aria-label="Primary"
          >
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={`font-medium text-gray-700 transition-colors hover:text-green-600 ${focusRing}`}
            >
              Home
            </Link>
            <Link
              href="/products"
              aria-current={pathname === "/products" ? "page" : undefined}
              className={`font-medium text-gray-700 transition-colors hover:text-green-600 ${focusRing}`}
            >
              Shop
            </Link>

            <div className="group relative">
              <Link
                href="/categories"
                aria-current={pathname === "/categories" ? "page" : undefined}
                aria-haspopup="true"
                className={`flex items-center gap-1.5 py-2 font-medium text-gray-700 transition-colors hover:text-green-600 ${focusRing}`}
              >
                Categories
                <ChevronIcon className="h-[10px] w-[13px] transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </Link>

              <div className="invisible absolute left-0 top-full pt-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="min-w-[200px] rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                  {categoryLinks.map(({ href, label }) => (
                    <Link
                      key={label}
                      href={href}
                      className="block px-4 py-2.5 text-gray-600 transition-colors hover:bg-green-50 hover:text-green-600 focus-visible:bg-green-50 focus-visible:text-green-600 focus-visible:outline-none"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/brands"
              aria-current={pathname === "/brands" ? "page" : undefined}
              className={`font-medium text-gray-700 transition-colors hover:text-green-600 ${focusRing}`}
            >
              Brands
            </Link>
          </nav>

          <div className="flex items-center gap-1 lg:gap-2">
            <Link
              href="/contact"
              className={`mr-2 hidden items-center gap-2 border-r border-gray-200 pr-3 transition-opacity hover:opacity-80 lg:flex ${focusRing}`}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
                <SupportIcon className="h-[17px] w-5 text-green-600" />
              </div>
              <div className="text-xs">
                <div className="text-gray-400">Support</div>
                <div className="font-semibold text-gray-700">24/7 Help</div>
              </div>
            </Link>

            <Link
              href="/wishlist"
              onClick={() => {
                if (!user && !isLoading) notify.info("Sign in to view your wishlist.");
              }}
              title="Wishlist"
              aria-label="Wishlist"
              className={`group relative rounded-full p-2.5 transition-colors hover:bg-gray-100 ${focusRing}`}
            >
              <HeartIcon className="h-5 w-[25px] text-gray-500 transition-colors group-hover:text-green-600" />
            </Link>

            <Link
              href="/cart"
              title="Cart"
              aria-label="Cart"
              className={`group relative rounded-full p-2.5 transition-colors hover:bg-gray-100 ${focusRing}`}
            >
              <CartIcon className="h-[21px] w-[25px] text-gray-500 transition-colors group-hover:text-green-600" />
              {totalItems > 0 ? (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-green-600 text-[11px] font-semibold text-white">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              ) : null}
            </Link>

            {isLoading ? null : user ? (
              <Link
                href="/profile"
                title="Account"
                aria-label="Account"
                className={`group relative hidden rounded-full p-2.5 transition-colors hover:bg-gray-100 lg:flex ${focusRing}`}
              >
                <AccountIcon className="h-5 w-[25px] text-gray-500 transition-colors group-hover:text-green-600" />
              </Link>
            ) : (
              <Link
                href="/login"
                title="Sign In"
                aria-label="Sign In"
                className={`hidden h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#16a34a] px-5 text-[14px] leading-5 font-semibold text-white shadow-[0px_1px_3px_0px_rgba(22,163,74,0.2),0px_1px_2px_-1px_rgba(22,163,74,0.2)] transition-colors hover:bg-green-700 lg:flex ${focusRing}`}
              >
                <Image
                  src="/topbar/user.svg"
                  alt=""
                  width={15}
                  height={12}
                  unoptimized
                  className="h-3 w-[15px] brightness-0 invert"
                />
                Sign In
              </Link>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className={`ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white transition-colors hover:bg-green-700 lg:hidden ${focusRing}`}
            >
              <MenuIcon className="h-4 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 lg:hidden ${
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={handleClose}
        aria-hidden={!isMenuOpen}
      >
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          inert={!isMenuOpen}
          onKeyDown={handlePanelKeyDown}
          onClick={(event) => event.stopPropagation()}
          className={`fixed right-0 top-0 h-full w-80 max-w-[85vw] overflow-y-auto bg-white shadow-2xl transition-transform duration-300 ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-4">
            <Image
              src="/navbar/freshcart-logo.svg"
              alt="FreshCart"
              width={166}
              height={32}
              className="h-8 w-auto"
            />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close menu"
              className={`flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 ${focusRing}`}
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <Form
            role="search"
            action="/products/search"
            onSubmit={handleClose}
            className="border-b border-gray-100 p-4"
          >
            <div className="relative">
              <label htmlFor="mobile-search" className="sr-only">
                Search products
              </label>
              <input
                id="mobile-search"
                name="q"
                type="text"
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-12 text-sm text-gray-700 placeholder:text-gray-700/50 focus:border-green-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20"
              />
              <button
                type="submit"
                aria-label="Search"
                className={`absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg bg-green-600 text-white transition-colors hover:bg-green-700 ${focusRing}`}
              >
                <SearchIcon className="h-[15px] w-[18px]" />
              </button>
            </div>
          </Form>

          <nav className="p-4" aria-label="Mobile primary">
            <div className="space-y-1">
              {mobileNavLinks.map(({ href, label }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={handleClose}
                  aria-current={pathname === href ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-green-50 hover:text-green-600 ${focusRing}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </nav>

          <div className="mx-4 border-t border-gray-100" />

          <div className="space-y-1 p-4">
            {isLoading ? null : user ? (
              <>
                <Link
                  href="/profile"
                  onClick={handleClose}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-green-50 ${focusRing}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50">
                      <AccountIcon className="h-5 w-[25px] text-green-600" />
                    </div>
                    <span className="font-medium text-gray-700">{user.name}</span>
                  </div>
                </Link>
                <Link
                  href="/wishlist"
                  onClick={handleClose}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-green-50 ${focusRing}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50">
                      <HeartIcon className="h-5 w-[25px] text-red-500" />
                    </div>
                    <span className="font-medium text-gray-700">Wishlist</span>
                  </div>
                </Link>
                <Link
                  href="/cart"
                  onClick={handleClose}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-green-50 ${focusRing}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50">
                      <CartIcon className="h-[21px] w-[25px] text-green-600" />
                    </div>
                    <span className="font-medium text-gray-700">Cart</span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-green-50 ${focusRing}`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50">
                    <Image src="/topbar/sign-out.svg" alt="" width={15} height={12} />
                  </span>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/login"
                    onClick={handleClose}
                    className={`flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-700 ${focusRing}`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={handleClose}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 border-green-600 px-4 py-3 font-semibold text-green-600 transition-colors hover:bg-green-50 ${focusRing}`}
                  >
                    Sign Up
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="mx-4 border-t border-gray-100" />

          <Link
            href="/contact"
            onClick={handleClose}
            className={`mx-4 mb-6 mt-2 flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 transition-colors hover:bg-green-50 ${focusRing}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <SupportIcon className="h-[17px] w-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-700">
                Need Help?
              </div>
              <div className="text-sm text-green-600">Contact Support</div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}







