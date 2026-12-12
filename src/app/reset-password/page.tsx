"use client";

import Image from "next/image";
import { EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import { notify } from "@/lib/notifications";
import { clearResetEmail, useResetEmail } from "@/lib/reset-flow";

const labelClass =
  "text-[14px] font-semibold leading-[20px] text-[#364153]";

const inputClass =
  "h-[52px] w-full rounded-[12px] border-2 border-[#e5e7eb] bg-white pl-[50px] pr-[50px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:ring-2 focus:ring-[#dcfce7] focus:outline-none";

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

function ResetPasswordForm() {
  const router = useRouter();
  const email = useResetEmail();
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "resetting">("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isNewPasswordValid = newPassword.trim().length >= 6;
    const doPasswordsMatch = newPassword === confirmPassword;

    if (!isNewPasswordValid) {
      setError("Your new password must be at least 6 characters");
      notify.warning("Check your new password.");
      return;
    }

    if (!doPasswordsMatch) {
      setError("Passwords do not match");
      notify.warning("Password confirmation must match the password.");
      return;
    }

    if (!email) {
      notify.error("Invalid reset session. Please request a new code.");
      return;
    }

    setError("");
    setStatus("resetting");

    try {
      await api.auth.resetPassword({ email, newPassword });

      clearResetEmail();
      notify.success("Password reset successfully!");
      router.push("/login");
    } catch (err) {
      notify.failure(err, "Could not reset your password. Request a new code and try again.");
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

            {/* Reset password card */}
            <div className="mx-auto flex w-full max-w-[616px] flex-col overflow-hidden rounded-[16px] bg-white p-8 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] sm:p-12 lg:mx-0 lg:max-w-none">
              <div className="flex flex-col items-center">
                <p className="text-[30px] font-bold leading-[36px]">
                  <span className="text-[#16a34a]">Fresh</span>
                  <span className="text-[#1e2939]">Cart</span>
                </p>
                <h1 className="mt-4 text-[24px] font-bold leading-[32px] text-[#1e2939]">
                  Create New Password
                </h1>
                <p className="mt-2 text-center text-[16px] font-medium leading-[24px] text-[#4a5565]">
                  Your new password must be different from previous passwords
                </p>
              </div>

              <div className="mt-8 flex w-full items-center justify-center">
                <div className="flex items-center" aria-label="Reset password steps">
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#16a34a]">
                    <Image
                      src="/login/icons/auth-check-lg.svg"
                      alt=""
                      width={17.5}
                      height={14}
                      unoptimized
                      className="block h-[14px] w-[17.5px]"
                    />
                  </div>
                  <div className="mx-2 h-[2px] w-16 bg-[#16a34a]" />
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#16a34a]">
                    <Image
                      src="/login/icons/auth-check-lg.svg"
                      alt=""
                      width={17.5}
                      height={14}
                      unoptimized
                      className="block h-[14px] w-[17.5px]"
                    />
                  </div>
                  <div className="mx-2 h-[2px] w-16 bg-[#16a34a]" />
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#16a34a] shadow-[0px_0px_0px_4px_#dcfce7]">
                    <Image
                      src="/login/icons/auth-padlock-white.svg"
                      alt=""
                      width={15}
                      height={12.75}
                      unoptimized
                      className="block h-[12.75px] w-[15px]"
                    />
                  </div>
                </div>
              </div>

              <form onInvalid={() => notify.warning("Check your new password.")} onSubmit={handleSubmit} className="mt-8 flex w-full flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="newPassword" className={labelClass}>
                    New Password
                  </label>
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
                      id="newPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="Enter new password"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      aria-controls="newPassword"
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      onClick={() => setShowNewPassword((visible) => !visible)}
                      className="absolute top-1/2 right-4 flex -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                    >
                      {showNewPassword ? (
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

                <div className="flex flex-col gap-2">
                  <label htmlFor="confirmPassword" className={labelClass}>
                    Confirm Password
                  </label>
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
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Confirm new password"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      aria-controls="confirmPassword"
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                      className="absolute top-1/2 right-4 flex -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                    >
                      {showConfirmPassword ? (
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

                {error ? (
                  <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                    {error}
                  </p>
                ) : null}

                <button type="submit" disabled={status === "resetting"} className={primaryButtonClass}>
                  {status === "resetting" ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Features2 />
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
