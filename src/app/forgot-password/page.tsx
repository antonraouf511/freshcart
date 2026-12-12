"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import { notify } from "@/lib/notifications";
import { saveResetEmail } from "@/lib/reset-flow";

const labelClass =
  "text-[14px] font-semibold leading-[20px] text-[#364153]";

const inputClass =
  "h-[52px] w-full rounded-[12px] border-2 border-[#e5e7eb] bg-white pl-[50px] pr-[18px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:ring-2 focus:ring-[#dcfce7] focus:outline-none";

const primaryButtonClass =
  "flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#16a34a] px-4 py-3 text-[18px] font-semibold leading-[28px] text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-70";

const marketingFeatures = [
  {
    title: "Email Verification",
    icon: "/login/icons/auth-feature-email.svg",
    sizeClass: "h-[14px] w-[17.5px]",
  },
  {
    title: "Secure Reset",
    icon: "/login/icons/auth-feature-secure.svg",
    sizeClass: "h-[14px] w-[17.5px]",
  },
  {
    title: "Encrypted",
    icon: "/login/icons/auth-feature-encrypted.svg",
    sizeClass: "h-[14.875px] w-[17.5px]",
  },
];

function ResetIllustration() {
  return (
    <div className="relative flex h-[384px] w-full items-center justify-center overflow-hidden rounded-[16px] bg-[linear-gradient(148.06deg,#f0fdf4_0%,#f0fdf4_50%,#f3f4f6_100%)] pb-[118px] pt-[115.15px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
      <span className="absolute top-8 left-8 size-24 rounded-full bg-[rgba(220,252,231,0.5)]" />
      <span className="absolute right-10 bottom-12 size-32 rounded-full bg-[rgba(220,252,231,0.5)]" />
      <span className="absolute top-20 right-20 size-16 rounded-full bg-[rgba(208,250,229,0.5)]" />

      <div className="relative flex flex-col items-center gap-[21.14px]">
        <div className="relative flex size-[117.708px] items-center justify-center">
          <div className="flex-none rotate-3">
            <div className="flex size-28 items-center justify-center rounded-[24px] bg-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
              <span className="flex size-20 items-center justify-center rounded-[16px] bg-[#dcfce7]">
                <Image
                  src="/login/icons/reset-padlock.svg"
                  alt=""
                  width={45}
                  height={36}
                  unoptimized
                  className="block h-9 w-[45px]"
                />
              </span>
            </div>
          </div>

          <div className="absolute top-[13.64px] left-[-66.36px] flex size-[66.419px] items-center justify-center">
            <div className="flex-none -rotate-12">
              <div className="flex size-14 items-center justify-center rounded-[12px] bg-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
                <Image
                  src="/login/icons/reset-bag.svg"
                  alt=""
                  width={25}
                  height={20}
                  unoptimized
                  className="block h-5 w-[25.01px]"
                />
              </div>
            </div>
          </div>

          <div className="absolute top-[29.64px] right-[-66.35px] flex size-[66.419px] items-center justify-center">
            <div className="flex-none rotate-12">
              <div className="flex size-14 items-center justify-center rounded-[12px] bg-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
                <Image
                  src="/login/icons/reset-shield.svg"
                  alt=""
                  width={25}
                  height={20}
                  unoptimized
                  className="block h-5 w-[25.01px]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="size-3 rounded-full bg-[#4ade80]" />
          <span className="size-3 rounded-full bg-[#22c55e]" />
          <span className="size-3 rounded-full bg-[#16a34a]" />
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending">("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isValidEmail) {
      setError("Please enter a valid email address");
      notify.warning("Check your email address.");
      return;
    }

    setError("");
    setStatus("sending");

    try {
      await api.auth.forgotPassword({ email });

      notify.success("Reset code sent to your email!");
      saveResetEmail(email);
      router.push("/verify-code");
    } catch (err) {
      notify.failure(err, "Could not send the reset code. Check your email address and try again.");
      setStatus("idle");
    }
  };

  return (
    <>
      <section className="w-full bg-white py-16 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1312px] px-4">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* Marketing column */}
            <div className="hidden min-w-0 flex-col gap-6 lg:flex">
              <ResetIllustration />

              <div className="flex flex-col gap-4 text-center">
                <h2 className="text-[30px] font-bold leading-[36px] text-[#1e2939]">
                  Reset Your Password
                </h2>
                <p className="text-[18px] font-medium leading-[28px] text-[#4a5565]">
                  Don&apos;t worry, it happens to the best of us. We&apos;ll help
                  you get back into your account in no time.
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
                        className={`mr-2 block shrink-0 ${feature.sizeClass}`}
                      />
                      <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        {feature.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Forgot password card */}
            <div className="mx-auto flex w-full max-w-[616px] flex-col overflow-hidden rounded-[16px] bg-white p-8 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] sm:p-12 lg:mx-0 lg:max-w-none">
              <div className="flex flex-col items-center">
                <p className="text-[30px] font-bold leading-[36px]">
                  <span className="text-[#16a34a]">Fresh</span>
                  <span className="text-[#1e2939]">Cart</span>
                </p>
                <h1 className="mt-4 text-[24px] font-bold leading-[32px] text-[#1e2939]">
                  Forgot Password?
                </h1>
                <p className="mt-2 text-center text-[16px] font-medium leading-[24px] text-[#4a5565]">
                  No worries, we&apos;ll send you a reset code
                </p>
              </div>

              <div className="mt-8 flex w-full items-center justify-center">
                <div className="flex items-center" aria-label="Reset password steps">
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#16a34a] shadow-[0px_0px_0px_4px_#dcfce7]">
                    <Image
                      src="/login/icons/auth-check.svg"
                      alt=""
                      width={15}
                      height={12}
                      unoptimized
                      className="block h-3 w-[15px]"
                    />
                  </div>
                  <div className="mx-2 h-[2px] w-16 bg-[#e5e7eb]" />
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#f3f4f6]">
                    <Image
                      src="/login/icons/auth-step-lock.svg"
                      alt=""
                      width={15}
                      height={12}
                      unoptimized
                      className="block h-3 w-[15px]"
                    />
                  </div>
                  <div className="mx-2 h-[2px] w-16 bg-[#e5e7eb]" />
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#f3f4f6]">
                    <Image
                      src="/login/icons/auth-step-lock-2.svg"
                      alt=""
                      width={15}
                      height={12.75}
                      unoptimized
                      className="block h-[12.75px] w-[15px]"
                    />
                  </div>
                </div>
              </div>

              <form onInvalid={() => notify.warning("Check your email address.")} onSubmit={handleSubmit} className="mt-8 flex w-full flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className={labelClass}>
                    Email Address
                  </label>
                  <div className="relative">
                    <Image
                      src="/login/icons/auth-email.svg"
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
                      placeholder="Enter your email address"
                      className={inputClass}
                    />
                  </div>
                  {error ? (
                    <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                      {error}
                    </p>
                  ) : null}
                </div>

                <button type="submit" disabled={status === "sending"} className={primaryButtonClass}>
                  {status === "sending" ? "Sending..." : "Send Reset Code"}
                </button>

                <div className="flex flex-col items-center pt-[0.5px] pb-[3px]">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-[14px] font-medium leading-[20px] text-[#16a34a] transition-colors duration-200 hover:text-[#15803d]"
                  >
                    <Image
                      src="/login/icons/auth-arrow-left.svg"
                      alt=""
                      width={15}
                      height={12}
                      unoptimized
                      className="block h-3 w-[15px]"
                    />
                    Back to Sign In
                  </Link>
                </div>
              </form>

              <div className="mt-8 border-t border-[#f3f4f6] pt-6 text-center">
                <p className="text-[16px] font-medium leading-[24px] text-[#4a5565]">
                  Remember your password?{" "}
                  <Link
                    href="/login"
                    className="text-[16px] font-semibold leading-[24px] text-[#16a34a] transition-colors duration-200 hover:text-[#15803d]"
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Features2 />
    </>
  );
}
