"use client";

import { notify } from "@/lib/notifications";
import { useState, type FormEvent } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Perk = {
  label: string;
  icon: string;
};

type StoreLink = {
  label: string;
  name: string;
  icon: string;
  href: string;
};

const perks: Perk[] = [
  { label: "Fresh Picks Weekly", icon: "/subscribe/icons/perk-fresh.svg" },
  { label: "Free Delivery Codes", icon: "/subscribe/icons/perk-delivery.svg" },
  { label: "Members-Only Deals", icon: "/subscribe/icons/perk-deals.svg" },
];

const storeLinks: StoreLink[] = [
  {
    label: "Download on",
    name: "App Store",
    icon: "/subscribe/icons/apple.svg",
    href: "https://www.apple.com/app-store/",
  },
  {
    label: "Get it on",
    name: "Google Play",
    icon: "/subscribe/icons/google-play.svg",
    href: "https://play.google.com/store/apps",
  },
];

type FormStatus = "idle" | "loading" | "error";

export type SubscribeProps = {
  /** Main heading text, rendered in the dark heading color. */
  title?: string;
  /** Highlighted part of the heading, rendered in the brand green. */
  titleAccent?: string;
  /** Supporting copy shown under the heading. */
  description?: string;
  /** Placeholder shown inside the email field. */
  placeholder?: string;
  /** Label of the submit button. */
  buttonLabel?: string;
};

export default function Subscribe({
  title = "Get the Freshest Updates",
  titleAccent = "Delivered Free",
  description = "Weekly recipes, seasonal offers & exclusive member perks.",
  placeholder = "you@example.com",
  buttonLabel = "Subscribe",
}: SubscribeProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const describedBy = [
    "subscribe-note",
    status === "error" ? "subscribe-email-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = email.trim();

    if (!EMAIL_PATTERN.test(value)) {
      setStatus("error");
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    // Preserve the existing loading state without claiming a subscription.
    window.setTimeout(() => {
      setStatus("idle");
      notify.info("Newsletter signup is currently unavailable.");
    }, 700);
  }

  function handleEmailChange(value: string) {
    setEmail(value);

    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  return (
    <section
      aria-labelledby="subscribe-heading"
      className="w-full bg-[linear-gradient(to_bottom,#ffffff_0%,#f9fafb_100%)] py-10 font-[family-name:var(--font-exo)] sm:py-12 2xl:py-[64px]"
    >
      <div className="mx-auto w-full max-w-[1472px] px-4 sm:px-6 lg:px-8 2xl:px-0">
        <div className="relative w-full overflow-hidden rounded-[24px] border border-[rgba(208,250,229,0.5)] bg-[linear-gradient(161.00348846534237deg,#f3f4f6_0%,#ffffff_50%,#fef2f2_100%)] shadow-[0px_25px_50px_-12px_rgba(0,188,125,0.1)] sm:rounded-[32px] 2xl:rounded-[40px]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[161px] -right-[81px] size-[320px] rounded-full bg-[linear-gradient(135deg,rgba(164,244,207,0.4)_0%,rgba(164,244,207,0)_100%)] blur-[32px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[129px] -left-[65px] size-[256px] rounded-full bg-[linear-gradient(45deg,rgba(150,247,228,0.3)_0%,rgba(150,247,228,0)_100%)] blur-[32px]"
          />

          <div className="relative flex flex-col gap-8 p-6 sm:p-8 lg:p-10 xl:flex-row xl:items-start xl:justify-center xl:gap-[32px] xl:p-12 2xl:min-h-[504.75px] 2xl:p-[56px]">
            {/* Newsletter */}
            <div className="flex w-full flex-col gap-[23px] xl:min-w-0 xl:flex-1 xl:self-stretch">
              <div className="flex w-full items-center gap-[16px]">
                <div className="flex size-[56px] shrink-0 items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#00bc7d_0%,#00bba7_100%)] shadow-[0px_10px_15px_-3px_rgba(0,188,125,0.3),0px_4px_6px_-4px_rgba(0,188,125,0.3)]">
                  <Image
                    src="/subscribe/icons/mail.svg"
                    alt=""
                    width={25}
                    height={20}
                    unoptimized
                    className="block"
                  />
                </div>

                <div className="flex flex-col">
                  <p className="text-[14px] font-semibold leading-[20px] tracking-[0.35px] whitespace-nowrap text-[#009966] uppercase">
                    Newsletter
                  </p>
                  <p className="text-[12px] font-medium leading-[16px] whitespace-nowrap text-[#6a7282]">
                    50,000+ subscribers
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-col gap-[12px]">
                <h2
                  id="subscribe-heading"
                  className="w-full text-[28px] font-bold leading-[36px] text-[#101828] sm:text-[32px] sm:leading-[42px] xl:text-[36px] xl:leading-[49.5px]"
                >
                  {title}{" "}
                  <span className="text-[#009966]">{titleAccent}</span>
                </h2>
                <p className="w-full text-[16px] font-medium leading-[24px] text-[#6a7282] sm:text-[18px] sm:leading-[28px]">
                  {description}
                </p>
              </div>

              <div className="flex w-full flex-wrap items-start gap-[12px] 2xl:h-[51px] 2xl:pt-px">
                {perks.map((perk) => (
                  <div
                    key={perk.label}
                    className="flex items-center gap-[10px] rounded-full border border-[#d0fae5] bg-white/80 px-[17px] py-[11px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] backdrop-blur-[4px] 2xl:self-stretch"
                  >
                    <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[#d0fae5]">
                      <Image
                        src={perk.icon}
                        alt=""
                        width={15}
                        height={12}
                        unoptimized
                        className="block"
                      />
                    </span>
                    <span className="text-[14px] font-medium leading-[20px] whitespace-nowrap text-[#364153]">
                      {perk.label}
                    </span>
                  </div>
                ))}
              </div>

              <form
                noValidate
                onSubmit={handleSubmit}
                className="flex w-full flex-col gap-[12px] pt-[9px]"
              >
                <div className="flex w-full flex-col items-start gap-[12px] sm:flex-row">
                  <div className="relative w-full flex-1">
                    <label htmlFor="subscribe-email" className="sr-only">
                      Email address
                    </label>
                    <Input
                      id="subscribe-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder={placeholder}
                      value={email}
                      onChange={(event) => handleEmailChange(event.target.value)}
                      aria-invalid={status === "error"}
                      aria-describedby={describedBy}
                      className={cn(
                        "h-auto w-full rounded-[16px] border-2 border-[#e5e7eb] bg-white px-[22px] pt-[19px] pb-[20px] text-[16px] leading-[19px] font-medium text-[#101828] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] transition-colors duration-200 placeholder:text-[#99a1af] focus-visible:border-[#00bc7d] focus-visible:ring-0 md:text-[16px]",
                        status === "error" &&
                          "border-destructive focus-visible:border-destructive",
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={status === "loading"}
                    className="h-auto w-full shrink-0 gap-[12px] rounded-[16px] border-0 bg-[linear-gradient(to_right,#009966_0%,#00bc7d_100%)] px-[32px] py-[18px] text-[16px] leading-[24px] font-semibold text-white shadow-[0px_10px_15px_-3px_rgba(0,188,125,0.3),0px_4px_6px_-4px_rgba(0,188,125,0.3)] transition-[filter] duration-200 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-[#00bc7d]/40 focus-visible:ring-offset-2 disabled:opacity-70 sm:w-auto"
                  >
                    <span>
                      {status === "loading" ? "Subscribing..." : buttonLabel}
                    </span>
                    <Image
                      src="/subscribe/icons/arrow-right.svg"
                      alt=""
                      width={18}
                      height={14}
                      unoptimized
                      className="block h-[14px] w-[17.5px]"
                    />
                  </Button>
                </div>

                <div className="flex w-full flex-col gap-[4px]">
                  {status === "error" ? (
                    <p
                      id="subscribe-email-error"
                      role="alert"
                      className="pl-[4px] text-[12px] font-medium leading-[16px] text-destructive"
                    >
                      {errorMessage}
                    </p>
                  ) : null}

                  <p
                    id="subscribe-note"
                    className="pl-[4px] text-[12px] font-medium leading-[16px] text-[#99a1af]"
                  >
                    ✨ Unsubscribe anytime. No spam, ever.
                  </p>
                </div>
              </form>
            </div>

            {/* Mobile app promo */}
            <div className="flex w-full flex-col items-start justify-center border-t border-[#d0fae5] pt-8 xl:w-[524px] xl:shrink-0 xl:self-stretch xl:border-t-0 xl:border-l xl:pt-0 xl:pl-[32px]">
              <div className="relative flex h-full w-full flex-col items-start justify-center overflow-hidden rounded-[24px] bg-[linear-gradient(141.34374960603407deg,#101828_0%,#1e2939_100%)] p-6 sm:p-8">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 size-[128px] rounded-full bg-[rgba(0,188,125,0.2)] blur-[20px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 size-[96px] rounded-full bg-[rgba(0,187,167,0.2)] blur-[20px]"
                />

                <div className="relative flex w-full flex-col items-start">
                  <div className="inline-flex items-center rounded-full border border-[rgba(0,188,125,0.3)] bg-[rgba(0,188,125,0.2)] px-[13px] py-[7px]">
                    <span className="text-[12px] font-semibold leading-[16px] whitespace-nowrap text-[#00d492]">
                      📱 MOBILE APP
                    </span>
                  </div>

                  <h3 className="mt-[18px] text-[24px] font-bold leading-[30px] text-white">
                    Shop Faster on Our App
                  </h3>

                  <p className="mt-[19px] text-[14px] font-medium leading-[22.75px] text-[#99a1af]">
                    Get app-exclusive deals &amp; 15% off your first order.
                  </p>

                  <div className="mt-[20px] flex w-full flex-col items-start gap-[12px] pt-[8px]">
                    {storeLinks.map((store) => (
                      <a
                        key={store.name}
                        href={store.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.1)] px-[17px] py-[13px] backdrop-blur-[4px] transition-colors duration-200 hover:bg-[rgba(255,255,255,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00d492]"
                      >
                        <Image
                          src={store.icon}
                          alt=""
                          width={25}
                          height={20}
                          unoptimized
                          className="block shrink-0"
                        />
                        <span className="flex flex-col items-start text-left">
                          <span className="mb-[-2px] text-[10px] font-medium leading-[15px] tracking-[0.25px] text-[#99a1af] uppercase">
                            {store.label}
                          </span>
                          <span className="text-[14px] font-semibold leading-[20px] text-white">
                            {store.name}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="mt-[16px] flex w-full items-center gap-[8px] pt-[8px]">
                    <span className="text-[14px] font-medium leading-[20px] whitespace-nowrap text-[#fdc700]">
                      ★★★★★
                    </span>
                    <span className="text-[14px] font-medium leading-[20px] whitespace-nowrap text-[#99a1af]">
                      4.9 • 100K+ downloads
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
