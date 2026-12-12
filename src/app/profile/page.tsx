"use client";

import Image from "next/image";
import { EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import { notify } from "@/lib/notifications";
import { useAuth } from "@/context/AuthContext";

const inputClass =
  "h-[50px] w-full rounded-[12px] border border-[#e5e7eb] bg-white px-[17px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:outline-none";

const inputWithIconClass =
  "h-[50px] w-full rounded-[12px] border border-[#e5e7eb] bg-white pl-[17px] pr-[49px] text-[16px] font-medium leading-[21px] text-[#364153] transition-colors duration-200 placeholder:text-[rgba(54,65,83,0.5)] focus:border-[#16a34a] focus:outline-none";

const labelClass =
  "text-[14px] font-medium leading-[20px] text-[#364153]";

const cardClass =
  "flex w-full flex-col overflow-clip rounded-[24px] border border-[#f3f4f6] bg-white p-px shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]";

const actionButtonClass =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#16a34a] px-6 py-3 text-[16px] font-semibold leading-[24px] text-white shadow-[0px_10px_15px_-3px_rgba(22,163,74,0.25),0px_4px_6px_-4px_rgba(22,163,74,0.25)] transition-colors duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-70";

const passwordButtonClass =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#e17100] px-6 py-3 text-[16px] font-semibold leading-[24px] text-white shadow-[0px_10px_15px_-3px_rgba(225,113,0,0.25),0px_4px_6px_-4px_rgba(225,113,0,0.25)] transition-colors duration-200 hover:bg-[#c95f00] disabled:cursor-not-allowed disabled:opacity-70";

export default function ProfilePage() {
  const { refetchUser } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [profileStatus, setProfileStatus] = useState<"idle" | "saving">("idle");
  const [passwordStatus, setPasswordStatus] = useState<"idle" | "changing">("idle");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Fetch user profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.auth.getMe();
        setFullName(response.name ?? "");
        setEmail(response.email ?? "");
        setPhone(response.phone ?? "");
      } catch (err) {
        notify.failure(err, "Could not load your profile. Please refresh and try again.");
      }
    };

    fetchProfile();
  }, []);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!fullName.trim() || !isValidEmail) {
      notify.warning("Check your profile details.");
      setProfileError("Please provide a valid name and email address");
      return;
    }

    setProfileError("");
    setProfileStatus("saving");

    try {
      await api.auth.updateMe({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      notify.success("Profile updated successfully.");
      await refetchUser();
    } catch (err) {
      notify.failure(err, "Could not update your profile. Please try again.");
      return;
    } finally {
      setProfileStatus("idle");
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!currentPassword) {
      setPasswordError("Please enter your current password");
      notify.warning("Check the highlighted password details.");
      return;
    }
    if (newPassword.trim().length < 6) {
      setPasswordError("Your new password must be at least 6 characters");
      notify.warning("Check the highlighted password details.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError("Passwords do not match");
      notify.warning("Check the highlighted password details.");
      return;
    }

    setPasswordError("");
    setPasswordStatus("changing");

    try {
      await api.auth.changePassword({
        currentPassword,
        password: newPassword,
        rePassword: confirmNewPassword,
      });

      notify.success("Password changed successfully.");
      setCurrentPassword("");
      setShowCurrentPassword(false);
      setNewPassword("");
      setShowNewPassword(false);
      setConfirmNewPassword("");
      setShowConfirmNewPassword(false);
    } catch (err) {
      notify.failure(err, "Could not change your password. Check your current password and try again.");
      return;
    } finally {
      setPasswordStatus("idle");
    }
  };

  return (
    <div className="flex w-full flex-col font-[family-name:var(--font-exo)]">
      <div className="flex w-full flex-col items-center gap-8 bg-[rgba(249,250,251,0.5)] pb-8">
      {/* Hero */}
      <div className="w-full bg-[linear-gradient(173.935deg,#16a34a_0%,#22c55e_50%,#4ade80_100%)]">
        <div className="mx-auto flex w-full max-w-[1536px] flex-col items-start gap-6 px-4 py-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2">
            <Link
              href="/"
              className="text-[14px] font-medium leading-[20px] text-white/70 transition-colors duration-200 hover:text-white"
            >
              Home
            </Link>
            <span className="text-[14px] font-medium leading-[20px] text-white/40">
              /
            </span>
            <span className="text-[14px] font-medium leading-[20px] text-white">
              My Account
            </span>
          </nav>

          <div className="flex w-full items-center gap-5">
            <div className="relative flex size-16 shrink-0 items-center justify-center rounded-[16px] bg-white/20 backdrop-blur-[4px] shadow-[0px_0px_0px_1px_rgba(255,255,255,0.3),0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
              <Image
                src="/login/icons/user.svg"
                alt=""
                width={37.5}
                height={30}
                unoptimized
                className="block h-[30px] w-[37.5px]"
              />
            </div>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <h1 className="text-[30px] font-bold leading-[36px] tracking-[-0.75px] text-white">
                My Account
              </h1>
              <p className="text-[16px] font-medium leading-[24px] text-white/80">
                Manage your addresses and account settings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
          <aside className="w-full shrink-0 lg:w-[288px]">
            <nav className="flex w-full flex-col overflow-clip rounded-[16px] border border-[#f3f4f6] bg-white p-px shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]">
              <div className="border-b border-[#f3f4f6] p-4">
                <h2 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                  My Account
                </h2>
              </div>
              <ul className="flex flex-col p-2">
                <li>
                  <Link
                    href="/profile/addresses"
                    className="flex items-center gap-3 rounded-[12px] px-4 py-3 transition-colors duration-200 hover:bg-[#f9fafb]"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#f3f4f6]">
                      <Image
                        src="/profile/icons/pin.svg"
                        alt=""
                        width={10.5}
                        height={14.08}
                        unoptimized
                        className="block h-[14.08px] w-[10.5px]"
                      />
                    </span>
                    <span className="flex-1 text-left text-[16px] font-medium leading-[24px] text-[#4a5565]">
                      My Addresses
                    </span>
                    <Image
                      src="/profile/icons/chevron.svg"
                      alt=""
                      width={6}
                      height={10.5}
                      unoptimized
                      className="block h-[10.5px] w-[6px]"
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profile"
                    aria-current="page"
                    className="flex items-center gap-3 rounded-[12px] bg-[#f0fdf4] px-4 py-3 transition-colors duration-200"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#22c55e]">
                      <Image
                        src="/profile/icons/gear-active.svg"
                        alt=""
                        width={13.94}
                        height={14.88}
                        unoptimized
                        className="block h-[14.88px] w-[13.94px]"
                      />
                    </span>
                    <span className="flex-1 text-left text-[16px] font-medium leading-[24px] text-[#15803d]">
                      Settings
                    </span>
                    <Image
                      src="/profile/icons/chevron-active.svg"
                      alt=""
                      width={6}
                      height={10.5}
                      unoptimized
                      className="block h-[10.5px] w-[6px]"
                    />
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>

          <main className="flex w-full min-w-0 flex-1 flex-col items-start gap-6">
            <div className="flex w-full flex-col items-start gap-1">
              <h2 className="text-[20px] font-bold leading-[28px] text-[#101828]">
                Account Settings
              </h2>
              <p className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                Update your profile information and change your password
              </p>
            </div>

            {/* Profile + account information card */}
            <section className={cardClass}>
              <div className="w-full border-b border-[#f3f4f6]">
                <div className="flex flex-col gap-6 px-8 pb-[33px] pt-8">
                  <div className="flex items-center gap-4">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#dcfce7]">
                      <Image
                        src="/profile/icons/profile-chip.svg"
                        alt=""
                        width={30}
                        height={24}
                        unoptimized
                        className="block h-[24px] w-[30px]"
                      />
                    </div>
                    <div className="flex flex-col items-start">
                      <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                        Profile Information
                      </h3>
                      <p className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        Update your personal details
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} className="flex w-full flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="fullName" className={labelClass}>
                        Full Name
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="email" className={labelClass}>
                        Email Address
                      </label>
                      <div className="relative">
                        <input
                          id="email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="Enter your email"
                          className={inputWithIconClass}
                        />
                        <button
                          type="button"
                          className="absolute top-1/2 right-4 flex h-6 w-5 -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                          aria-label="Show email"
                        >
                          <Image
                            src="/login/icons/login-eye.svg"
                            alt=""
                            width={20}
                            height={16}
                            unoptimized
                            className="block h-4 w-5"
                          />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label htmlFor="phone" className={labelClass}>
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="01xxxxxxxxx"
                        className={inputClass}
                      />
                    </div>

                    {profileError ? (
                      <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                        {profileError}
                      </p>
                    ) : null}

                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={profileStatus === "saving"}
                        className={actionButtonClass}
                      >
                        {profileStatus === "saving" ? (
                          <span className="block size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        ) : (
                          <Image
                            src="/profile/icons/save.svg"
                            alt=""
                            width={14}
                            height={14}
                            unoptimized
                            className="block size-[14px]"
                          />
                        )}
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="w-full bg-[#f9fafb]">
                <div className="flex flex-col gap-4 p-8">
                  <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                    Account Information
                  </h3>
                  <div className="flex w-full flex-col gap-3">
                    <div className="flex w-full items-center justify-between">
                      <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        User ID
                      </span>
                      <span className="text-[14px] font-medium leading-[20px] text-[#364153]">
                        —
                      </span>
                    </div>
                    <div className="flex w-full items-center justify-between">
                      <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                        Role
                      </span>
                      <span className="rounded-[8px] bg-[#dcfce7] px-3 py-1 text-[14px] font-medium capitalize leading-[20px] text-[#15803d]">
                        user
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Change password card */}
            <section className={cardClass}>
              <div className="flex w-full flex-col gap-6 p-8">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-[#fef3c6]">
                    <Image
                      src="/profile/icons/password-chip.svg"
                      alt=""
                      width={30}
                      height={24}
                      unoptimized
                      className="block h-[24px] w-[30px]"
                    />
                  </div>
                  <div className="flex flex-col items-start">
                    <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                      Change Password
                    </h3>
                    <p className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                      Update your account password
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="flex w-full flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="currentPassword" className={labelClass}>
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="currentPassword"
                        name="currentPassword"
                        type={showCurrentPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        placeholder="Enter your current password"
                        className={inputWithIconClass}
                      />
                      <button
                        type="button"
                        className="absolute top-1/2 right-4 flex h-6 w-5 -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                        aria-controls="currentPassword"
                        aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                        onClick={() => setShowCurrentPassword((visible) => !visible)}
                      >
                        {showCurrentPassword ? (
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
                    <label htmlFor="newPassword" className={labelClass}>
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        name="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="Enter your new password"
                        className={inputWithIconClass}
                      />
                      <button
                        type="button"
                        className="absolute top-1/2 right-4 flex h-6 w-5 -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                        aria-controls="newPassword"
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                        onClick={() => setShowNewPassword((visible) => !visible)}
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
                    <p className="text-[12px] font-medium leading-[16px] text-[#6a7282]">
                      Must be at least 6 characters
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="confirmNewPassword" className={labelClass}>
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        id="confirmNewPassword"
                        name="confirmNewPassword"
                        type={showConfirmNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmNewPassword}
                        onChange={(event) => setConfirmNewPassword(event.target.value)}
                        placeholder="Confirm your new password"
                        className={inputWithIconClass}
                      />
                      <button
                        type="button"
                        className="absolute top-1/2 right-4 flex h-6 w-5 -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-200 hover:opacity-70"
                        aria-controls="confirmNewPassword"
                        aria-label={showConfirmNewPassword ? "Hide confirm new password" : "Show confirm new password"}
                        onClick={() => setShowConfirmNewPassword((visible) => !visible)}
                      >
                        {showConfirmNewPassword ? (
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

                  {passwordError ? (
                    <p className="text-[12px] font-medium leading-[16px] text-[#dc2626]">
                      {passwordError}
                    </p>
                  ) : null}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={passwordStatus === "changing"}
                      className={passwordButtonClass}
                    >
                      {passwordStatus === "changing" ? (
                        <span className="block size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      ) : (
                        <Image
                          src="/profile/icons/lock.svg"
                          alt=""
                          width={12}
                          height={17}
                          unoptimized
                          className="block h-[17px] w-3"
                        />
                      )}
                      Change Password
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </main>
        </div>
      </div>
      </div>

      <Features2 />
    </div>
  );
}
