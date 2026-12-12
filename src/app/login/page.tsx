"use client";

import Image from "next/image";
import { EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import { notify } from "@/lib/notifications";
import { postLoginPath, updateSession } from "@/lib/api/token";
import { useAuth } from "@/context/AuthContext";

type MarketingFeature = {
  title: string;
  icon: string;
};

type TrustBadge = {
  label: string;
  icon: string;
  width: number;
  height: number;
  iconClassName: string;
};

const marketingFeatures: MarketingFeature[] = [
  {
    title: "Free Delivery",
    icon: "/login/icons/login-feature-delivery.svg",
  },
  {
    title: "Secure Payment",
    icon: "/login/icons/login-feature-secure.svg",
  },
  {
    title: "24/7 Support",
    icon: "/login/icons/login-feature-support.svg",
  },
];

const socialButtons = [
  {
    label: "Continue with Google",
    icon: "/login/icons/login-google.svg",
  },
  {
    label: "Continue with Facebook",
    icon: "/login/icons/login-facebook.svg",
  },
];

const trustBadges: TrustBadge[] = [
  {
    label: "SSL Secured",
    icon: "/login/icons/login-trust-ssl.svg",
    width: 15,
    height: 12.75,
    iconClassName: "h-[12.75px] w-[15px]",
  },
  {
    label: "50K+ Users",
    icon: "/login/icons/login-trust-users.svg",
    width: 15,
    height: 12,
    iconClassName: "h-3 w-[15px]",
  },
  {
    label: "4.9 Rating",
    icon: "/login/icons/login-trust-rating.svg",
    width: 15,
    height: 12.75,
    iconClassName: "h-[12.75px] w-[15px]",
  },
];

const labelClass =
  "text-[14px] font-semibold leading-[20px] text-[#364153]";

const inputClass =
  "h-[52px] w-full rounded-[12px] border-2 border-[#e5e7eb] bg-white text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:ring-2 focus:ring-[#dcfce7] focus:outline-none";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Already signed in: skip the form and go where the user was heading.
  useEffect(() => {
    if (isAuthenticated) router.replace(postLoginPath(window.location.search));
  }, [isAuthenticated, router]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      notify.warning("Check your login details.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await api.auth.signIn({
        email: email.trim(),
        password,
      }, keepSignedIn);

      if (!response?.expiresAt) throw new Error("Missing session.");
      updateSession(response.expiresAt);
      router.refresh();
      notify.success("Login successful");
      router.replace(postLoginPath(window.location.search));
    } catch (err) {
      notify.failure(err, "Could not sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="w-full bg-white py-16 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1312px] px-4">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* Marketing column */}
            <div className="hidden min-w-0 flex-col gap-6 lg:flex">
              <div className="relative h-[384px] w-full overflow-hidden rounded-[16px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
                <Image
                  src="/login/images/login-illustration.png"
                  alt="Fresh groceries in a shopping cart"
                  width={1024}
                  height={1024}
                  className="absolute top-[-30.21%] left-0 h-[160.42%] w-full max-w-none"
                />
              </div>

              <div className="flex flex-col gap-4 text-center">
                <h2 className="text-[30px] font-bold leading-[36px] text-[#1e2939]">
                  FreshCart - Your One-Stop Shop for Fresh Products
                </h2>
                <p className="text-[18px] font-medium leading-[28px] text-[#4a5565]">
                  Join thousands of happy customers who trust FreshCart for
                  their daily grocery needs
                </p>
                <div className="flex items-center justify-center">
                  {marketingFeatures.map((feature, index) => (
                    <div
                      key={feature.title}
                      className={
                        index < marketingFeatures.length - 1
                          ? "flex items-center pr-8"
                          : "flex items-center"
                      }
                    >
                      <Image
                        src={feature.icon}
                        alt=""
                        width={17.5}
                        height={14}
                        unoptimized
                        className="mr-2 block h-[14px] w-[17.5px] shrink-0"
                      />
                      <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        {feature.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sign in card */}
            <div className="mx-auto flex w-full max-w-[616px] flex-col overflow-hidden rounded-[16px] bg-white p-8 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] sm:p-12 lg:mx-0 lg:max-w-none">
              <div className="flex flex-col items-center">
                <p className="text-[30px] font-bold leading-[36px]">
                  <span className="text-[#16a34a]">Fresh</span>
                  <span className="text-[#1e2939]">Cart</span>
                </p>
                <h1 className="mt-4 text-[24px] font-bold leading-[32px] text-[#1e2939]">
                  Welcome Back!
                </h1>
                <p className="mt-2 text-center text-[16px] font-medium leading-[24px] text-[#4a5565] lg:whitespace-nowrap">
                  Sign in to continue your fresh shopping experience
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                {socialButtons.map((button) => (
                  <button
                    key={button.label}
                    type="button"
                    className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 rounded-[12px] border-2 border-[#e5e7eb] bg-white px-[18px] py-[14px] text-[16px] font-medium leading-[24px] text-[#364153] transition-colors duration-200 hover:border-[#16a34a] hover:bg-[#f0fdf4]"
                  >
                    <Image
                      src={button.icon}
                      alt=""
                      width={22.5}
                      height={18}
                      unoptimized
                      className="block h-[18px] w-[22.5px] shrink-0"
                    />
                    {button.label}
                  </button>
                ))}
              </div>

              <div className="relative mt-6 flex h-5 items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#e5e7eb]" />
                <span className="relative bg-white px-4 text-[14px] font-medium leading-[20px] text-[#6a7282]">
                  OR CONTINUE WITH EMAIL
                </span>
              </div>

              <form
                onInvalid={() => notify.warning("Check your login details.")}
                onSubmit={handleSubmit}
                className="mt-6 flex flex-col gap-6"
              >
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className={labelClass}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Image
                      src="/login/icons/login-email.svg"
                      alt=""
                      width={20}
                      height={16}
                      unoptimized
                      className="pointer-events-none absolute top-1/2 left-4 block h-4 w-5 -translate-y-1/2"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Enter your email"
                      className={`${inputClass} pr-[18px] pl-[50px]`}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className={labelClass}>
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-[14px] font-medium leading-[20px] text-[#16a34a] transition-colors duration-200 hover:text-[#15803d]"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Image
                      src="/login/icons/login-lock.svg"
                      alt=""
                      width={20}
                      height={17}
                      unoptimized
                      className="pointer-events-none absolute top-1/2 left-4 block h-[17px] w-5 -translate-y-1/2"
                    />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
                      className={`${inputClass} pr-[50px] pl-[50px]`}
                    />
                    <button
                      type="button"
                      aria-controls="password"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute top-1/2 right-4 flex -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                    >
                      {showPassword ? (
                        <EyeOff className="size-5 text-[#99a1af]" aria-hidden="true" />
                      ) : (
                        <Image
                          src="/login/icons/login-eye.svg"
                          alt=""
                          width={20}
                          height={16}
                          unoptimized
                          className="block h-4 w-5"
                        />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    id="keep-signed-in"
                    name="keepSignedIn"
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(event) => setKeepSignedIn(event.target.checked)}
                    className="size-4 shrink-0 cursor-pointer accent-[#16a34a]"
                  />
                  <label
                    htmlFor="keep-signed-in"
                    className="ml-3 text-[14px] font-medium leading-[20px] text-[#364153]"
                  >
                    Keep me signed in
                  </label>
                </div>

                {error ? (
                  <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#16a34a] px-4 py-3 text-[18px] font-semibold leading-[28px] text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-[#15803d] hover:shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="mt-8 border-t border-[#f3f4f6] pt-6 text-center">
                <p className="flex flex-wrap items-center justify-center gap-2 text-[16px] font-medium leading-[24px] text-[#4a5565]">
                  <span>New to FreshCart?</span>
                  <Link
                    href="/signup"
                    className="text-[16px] font-semibold leading-[24px] text-[#16a34a] transition-colors duration-200 hover:text-[#15803d]"
                  >
                    Create an account
                  </Link>
                </p>
              </div>

              <div className="mt-6 flex items-center justify-center">
                {trustBadges.map((badge, index) => (
                  <div
                    key={badge.label}
                    className={
                      index < trustBadges.length - 1
                        ? "flex items-center pr-6"
                        : "flex items-center"
                    }
                  >
                    <Image
                      src={badge.icon}
                      alt=""
                      width={badge.width}
                      height={badge.height}
                      unoptimized
                      className={`mr-1 block shrink-0 ${badge.iconClassName}`}
                    />
                    <span className="text-[12px] font-medium leading-[16px] text-[#6a7282]">
                      {badge.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Features2 mobileColumns={2} />
    </>
  );
}
