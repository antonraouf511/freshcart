"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import { api } from "../../lib/api/services";
import { notify } from "@/lib/notifications";
import { postLoginPath, updateSession } from "@/lib/api/token";
import { useAuth } from "@/context/AuthContext";
import Features2 from "../_components/Features2/Features2";

type Benefit = {
  title: string;
  description: string;
  icon: string;
  /** Figma draws the Premium Quality badge 1.125px taller than its 18px box. */
  overhang?: boolean;
};

const benefits: Benefit[] = [
  {
    title: "Premium Quality",
    description: "Premium quality products sourced from trusted suppliers.",
    icon: "/login/icons/benefit-premium.svg",
    overhang: true,
  },
  {
    title: "Fast Delivery",
    description: "Same-day delivery available in most areas",
    icon: "/login/icons/benefit-delivery.svg",
  },
  {
    title: "Secure Shopping",
    description: "Your data and payments are completely secure",
    icon: "/login/icons/benefit-secure.svg",
  },
];

const ratingStars = [0, 1, 2, 3, 4];

const fieldLabelClass =
  "text-[16px] font-medium leading-[24px] text-[#364153]";

const fieldInputClass =
  "h-[42px] w-full rounded-[6px] border border-[rgba(153,161,175,0.4)] bg-white px-3 text-[16px] font-medium leading-[21px] text-[#364153] placeholder:text-[rgba(54,65,83,0.5)]";

type FieldProps = {
  id: string;
  label: string;
  placeholder: string;
  type?: "text" | "email" | "password" | "tel";
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

function Field({
  id,
  label,
  placeholder,
  type = "text",
  value,
  onChange,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={fieldInputClass}
      />
    </div>
  );
}

type SocialButtonProps = {
  icon: string;
  label: string;
  /** Figma caps each provider button at a slightly different width. */
  className?: string;
};

function SocialButton({ icon, label, className = "" }: SocialButtonProps) {
  return (
    <button
      type="button"
      className={`flex h-[42px] w-full items-center justify-center rounded-[8px] border border-[#d1d5dc] px-4 text-[16px] font-semibold leading-[24px] text-[#101828] sm:flex-1 xl:flex-initial ${className}`}
    >
      <Image
        src={icon}
        alt=""
        width={20}
        height={16}
        unoptimized
        className="mr-2 block h-4 w-5 shrink-0"
      />
      {label}
    </button>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // Already signed in: skip the form and go where the user was heading.
  useEffect(() => {
    if (isAuthenticated) router.replace(postLoginPath(window.location.search));
  }, [isAuthenticated, router]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [phone, setPhone] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !password || !rePassword || !phone.trim()) {
      setError("Please fill in all required fields.");
      notify.warning("Check your registration details.");
      return;
    }

    if (password !== rePassword) {
      setError("Passwords do not match.");
      notify.warning("Password confirmation must match the password.");
      return;
    }

    if (!terms) {
      setError("You must agree to the Terms of Service and Privacy Policy.");
      notify.warning("Check your registration details.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await api.auth.signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        rePassword,
        phone: phone.trim(),
      });

      if (!response?.expiresAt) throw new Error("Missing session.");
      updateSession(response.expiresAt);
      router.refresh();
      notify.success("Registration successful");
      router.replace(postLoginPath(window.location.search));
    } catch (err) {
      notify.failure(err, "Registration failed. Check your details and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    <section className="w-full bg-white px-0 py-10 font-[family-name:var(--font-exo)] sm:p-10">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-[48px] p-4 lg:grid-cols-2">
        {/* Marketing column */}
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-[36px] font-bold leading-[40px] text-[#364153]">
            Welcome to <span className="text-[#16a34a]">FreshCart</span>
          </h1>

          <p className="text-[20px] font-medium leading-[28px] text-[#364153]">
            Join thousands of happy customers who enjoy fresh groceries delivered
            right to your doorstep.
          </p>

          <ul className="flex flex-col gap-6 py-6">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#bbf7d0]">
                  {benefit.overhang ? (
                    <span className="relative block h-[18px] w-[22.5px]">
                      <Image
                        src={benefit.icon}
                        alt=""
                        width={23}
                        height={19}
                        unoptimized
                        className="absolute top-[-1.125px] left-0 block h-[19.125px] w-[22.5px]"
                      />
                    </span>
                  ) : (
                    <Image
                      src={benefit.icon}
                      alt=""
                      width={23}
                      height={18}
                      unoptimized
                      className="block h-[18px] w-[22.5px]"
                    />
                  )}
                </span>

                <div className="flex min-w-0 flex-col">
                  <h2 className="text-[18px] font-semibold leading-[28px] text-[#364153]">
                    {benefit.title}
                  </h2>
                  <p className="text-[16px] font-medium leading-[24px] text-[#4a5565]">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-4 rounded-[6px] bg-white p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]">
            <div className="flex items-center gap-4">
              <Image
                src="/login/images/avatar.png"
                alt=""
                width={48}
                height={48}
                className="block size-12 shrink-0 rounded-full object-cover"
              />
              <div className="flex flex-col">
                <p className="text-[16px] font-medium leading-[24px] text-[#364153]">
                  Sarah Johnson
                </p>
                <div
                  className="flex items-start pt-[3px] pb-[5px]"
                  role="img"
                  aria-label="Rated 5 out of 5"
                >
                  {ratingStars.map((star) => (
                    <Image
                      key={star}
                      src="/login/icons/star.svg"
                      alt=""
                      width={20}
                      height={17}
                      unoptimized
                      className="block h-4 w-5"
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[16px] font-medium italic leading-[24px] text-[#4a5565]">
              &quot;FreshCart has transformed my shopping experience. The quality
              of the products is outstanding, and the delivery is always on time.
              Highly recommend!&quot;
            </p>
          </div>
        </div>

        {/* Signup card */}
        <div className="flex min-w-0 flex-col gap-2 rounded-[16px] bg-white px-6 py-10 shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)]">
          <h2 className="text-center text-[30px] font-semibold leading-[36px] text-[#364153]">
            Create Your Account
          </h2>
          <p className="text-center text-[16px] font-medium leading-[24px] text-[#364153]">
            Start your fresh journey with us today
          </p>

          <div className="flex flex-col gap-2 py-8 sm:flex-row">
            <SocialButton
              icon="/login/icons/google.svg"
              label="Google"
              className="xl:w-[262.73px]"
            />
            <SocialButton
              icon="/login/icons/facebook.svg"
              label="Facebook"
              className="xl:w-[281.27px]"
            />
          </div>

          <div className="relative h-[2px] w-full bg-[rgba(209,213,220,0.3)]">
            <span className="absolute top-[-11px] left-1/2 flex h-6 -translate-x-1/2 items-center bg-white px-4 text-[16px] font-medium leading-[24px] text-[#364153]">
              or
            </span>
          </div>

          <form onInvalid={() => notify.warning("Check your registration details.")} onSubmit={handleSubmit} className="flex flex-col gap-7 py-2">
            <Field
              id="name"
              label="Name*"
              placeholder="Ali"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <Field
              id="email"
              type="email"
              label="Email*"
              placeholder="ali@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className={fieldLabelClass}>
                Password*
              </label>
              <input
                id="password"
                type="password"
                placeholder="create a strong password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={fieldInputClass}
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <div
                    className="h-1 min-w-px flex-1 rounded-[6px] bg-[#e5e7eb]"
                    role="img"
                    aria-label="Password strength: Weak"
                  />
                  <span className="min-w-[50.19px] shrink-0 pr-[14.19px] text-[14px] font-medium leading-[20px] text-[#364153]">
                    Weak
                  </span>
                </div>
                <p className="text-[12px] font-medium leading-[16px] text-[#6a7282]">
                  Must be at least 8 characters with numbers and symbols
                </p>
              </div>
            </div>

            <Field
              id="rePassword"
              type="password"
              label="Confirm Password*"
              placeholder="confirm your password"
              value={rePassword}
              onChange={(event) => setRePassword(event.target.value)}
            />

            <Field
              id="phone"
              type="tel"
              label="Phone Number*"
              placeholder="+1 234 567 8900"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />

            <div className="flex items-center gap-2">
              <input
                id="terms"
                type="checkbox"
                checked={terms}
                onChange={(event) => setTerms(event.target.checked)}
                className="block size-4 shrink-0 cursor-pointer accent-[#16a34a]"
              />
              <label
                htmlFor="terms"
                className="pl-2 text-[16px] font-medium leading-[24px] text-[#364153]"
              >
                I agree to the{" "}
                <a href="#" className="text-[#16a34a]">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#16a34a]">
                  Privacy Policy
                </a>{" "}
                *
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
              className="flex min-h-10 w-full items-center justify-center gap-2 rounded-[8px] bg-[#16a34a] px-4 py-2 text-[16px] font-semibold leading-[24px] text-white"
            >
              <Image
                src="/login/icons/user.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
                className="block h-4 w-5 shrink-0"
              />
              {isLoading ? "Creating Account..." : "Create My Account"}
            </button>
          </form>

          <p className="border-t border-[rgba(209,213,220,0.3)] pt-10 text-center text-[16px] font-medium leading-[24px] text-[#364153]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#16a34a]">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
    <Features2 mobileColumns={2} />
    </>
  );
}
