"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Info,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Zap,
} from "lucide-react";

import { notify } from "@/lib/notifications";

export type OrderSummaryLine = {
  image: string;
  title: string;
  quantity: number;
  price: number;
};

export type OrderSummaryProps = {
  variant?: "default" | "cart";
  itemCount: number;
  subtotal: number;
  shipping: number | null;
  total: number;
  items?: OrderSummaryLine[];
  showPromo?: boolean;
  showContinue?: boolean;
  checkoutHref?: string;
  checkoutLabel?: string;
  checkoutIcon?: ReactNode;
  onCheckout?: () => void;
  checkoutDisabled?: boolean;
  continueHref?: string;
  continueLabel?: string;
  className?: string;
  /** Applied through PUT /api/v2/cart/applyCoupon when provided. */
  onApplyPromo?: (code: string) => Promise<void>;
  promoApplied?: boolean;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function OrderSummary({
  variant = "default",
  itemCount,
  subtotal,
  shipping,
  total,
  items,
  showPromo = true,
  showContinue = true,
  checkoutHref = "/checkout",
  checkoutLabel = "Secure Checkout",
  checkoutIcon,
  onCheckout,
  checkoutDisabled = false,
  continueHref = "/products",
  continueLabel = "Continue Shopping",
  className = "",
  onApplyPromo,
  promoApplied = false,
}: OrderSummaryProps) {
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoStatus, setPromoStatus] = useState<
    "idle" | "applying" | "success" | "error"
  >("idle");
  const [promoError, setPromoError] = useState("");

  const handleApplyPromo = async () => {
    const code = promoCode.trim();

    if (!code) {
      setPromoStatus("error");
      setPromoError("Please enter a promo code.");
      return;
    }

    if (!onApplyPromo) {
      notify.info("Promo codes are unavailable here.");
      return;
    }

    setPromoStatus("applying");
    setPromoError("");

    try {
      await onApplyPromo(code);
      notify.success("Coupon applied successfully.");
      setPromoStatus("success");
    } catch (error) {
      setPromoStatus("idle");
      if (error instanceof Error && error.message === "Please sign in to apply a promo code.") {
        notify.warning("Please sign in to apply a promo code.");
      } else {
        notify.failure(error, "Could not apply this coupon. Check the code and try again.");
      }
    }
  };

  if (variant === "cart") {
    const shippingText = shipping === null ? "Calculated at checkout" : shipping === 0 ? "FREE" : `${formatPrice(shipping)} EGP`;
    const promoControl = showPromo ? (
      <div>
        {promoApplied ? (
          <p className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-3 text-center text-[14px] font-semibold text-[#15803d]">Promo code applied</p>
        ) : isPromoOpen ? (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <label htmlFor="cart-promo-code" className="sr-only">Promo code</label>
              <input id="cart-promo-code" value={promoCode} onChange={(event) => { setPromoCode(event.target.value); setPromoStatus("idle"); setPromoError(""); }} placeholder="Enter promo code" disabled={promoStatus === "applying"} className="h-[46px] min-w-0 flex-1 rounded-xl border border-[#e5e7eb] px-3 text-[14px] outline-none focus:border-[#16a34a]" />
              <button type="button" onClick={() => void handleApplyPromo()} disabled={promoStatus === "applying"} className="h-[46px] cursor-pointer rounded-xl bg-[#16a34a] px-4 text-[14px] font-semibold text-white disabled:opacity-60">{promoStatus === "applying" ? "Applying..." : "Apply"}</button>
            </div>
            {promoStatus === "error" && <p className="text-[12px] text-[#dc2626]">{promoError}</p>}
            {promoStatus === "success" && <p className="text-[12px] text-[#15803d]">Promo code applied successfully.</p>}
          </div>
        ) : (
          <button type="button" onClick={() => setIsPromoOpen(true)} className="flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#cbd5e1] text-[14px] font-medium text-[#475467] hover:border-[#16a34a] hover:text-[#16a34a]"><Tag className="size-4" aria-hidden="true" />Apply Promo Code</button>
        )}
      </div>
    ) : null;

    return (
      <section aria-labelledby="order-summary-title" className={`overflow-hidden rounded-2xl border border-[#f3f4f6] bg-white font-[family-name:var(--font-exo)] shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.06)] ${className}`}>
        <header className="flex h-[84px] flex-col justify-center bg-gradient-to-r from-[#16a34a] to-[#15803d] px-6 text-white">
          <h2 id="order-summary-title" className="flex items-center gap-2 text-[18px] font-bold leading-7"><Image src="/cart-summary.svg" alt="" width={23} height={19} aria-hidden="true" />Order Summary</h2>
          <p className="mt-1 text-[14px] leading-5 text-white/90">{itemCount} {itemCount === 1 ? "item" : "items"} in your cart</p>
        </header>
        <div className="flex flex-col gap-5 px-6 pb-9 pt-6">
          <div className="flex min-h-[76px] items-center gap-3 rounded-xl bg-gradient-to-r from-[#f0fdf4] to-[#f3f4f6] p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#dcfce7]"><Image src="/cart-truck.svg" alt="" width={20} height={16} aria-hidden="true" /></span>
            <div className="min-w-0"><p className="text-[16px] font-semibold leading-6 text-[#008236]">{shipping === 0 ? "Free Shipping!" : "Delivery options"}</p><p className="text-[14px] leading-5 text-[#00a63e]">{shipping === 0 ? "You qualify for free delivery" : "Shipping calculated at checkout"}</p></div>
          </div>
          <dl className="flex flex-col gap-3 text-[16px] leading-6">
            <div className="flex items-center justify-between gap-2"><dt className="text-[#475467]">Subtotal</dt><dd className="font-medium text-[#101828]">{formatPrice(subtotal)} EGP</dd></div>
            <div className="flex items-center justify-between gap-2"><dt className="text-[#475467]">Shipping</dt><dd className={`text-right text-[14px] font-medium ${shipping === 0 ? "text-[#00a63e]" : "text-[#667085]"}`}>{shippingText}</dd></div>
          </dl>
          <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#e5e7eb] pt-4"><span className="text-[16px] font-semibold text-[#101828]">{shipping === null ? "Estimated Total" : "Total"}</span><span className="whitespace-nowrap text-[24px] font-bold text-[#101828]">{formatPrice(total)}<span className="ml-1 text-[12px] font-medium text-[#667085]">EGP</span></span></div>
          {promoControl}
          {onCheckout ? (
            <button type="button" onClick={onCheckout} disabled={checkoutDisabled} className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-[16px] font-semibold text-white shadow-[0_8px_14px_rgba(22,163,74,0.18)] disabled:cursor-not-allowed disabled:opacity-60">{checkoutIcon ?? <Lock className="size-4" aria-hidden="true" />}{checkoutLabel}</button>
          ) : (
            <Link href={checkoutHref} onClick={() => { if (checkoutHref.startsWith("/login")) notify.info("Sign in to continue to checkout."); }} className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] text-[16px] font-semibold text-white shadow-[0_8px_14px_rgba(22,163,74,0.18)]">{checkoutIcon ?? <Lock className="size-4" aria-hidden="true" />}{checkoutLabel}</Link>
          )}
          <div className="flex items-center justify-center gap-4 text-[12px] text-[#667085]"><span className="flex items-center gap-1.5 whitespace-nowrap"><ShieldCheck className="size-4 text-[#16a34a]" aria-hidden="true" />Secure Payment</span><span className="h-4 w-px bg-[#e5e7eb]" /><span className="flex items-center gap-1.5 whitespace-nowrap"><Truck className="size-4 text-[#2b7fff]" aria-hidden="true" />Fast Delivery</span></div>
          {showContinue && <Link href={continueHref} className="mx-auto flex items-center gap-2 text-[14px] font-medium text-[#00a63e] hover:text-[#15803d]"><ArrowLeft className="size-4" aria-hidden="true" />{continueLabel}</Link>}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="order-summary-title"
      className={`overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white font-[family-name:var(--font-exo)] shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] ${className}`}
    >
      <header className="flex items-start gap-3 bg-[linear-gradient(90deg,#16a34a_0%,#15803d_100%)] px-5 py-4">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-white/15 text-white">
          <ShoppingBag className="size-4" aria-hidden="true" />
        </span>

        <div>
          <h2
            id="order-summary-title"
            className="text-[17px] font-bold leading-6 text-white"
          >
            Order Summary
          </h2>
          <p className="text-[13px] font-medium leading-5 text-white/80">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-4 p-5">
        {items && items.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {items.map((item, index) => (
              <li
                key={`${item.title}-${index}`}
                className="flex items-center gap-3 rounded-[10px] bg-[#f9fafb] px-3 py-2.5"
              >
                <span className="relative size-10 shrink-0 overflow-hidden rounded-[6px] bg-white">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[12px] font-semibold leading-5 text-[#364153]">
                    {item.title}
                  </p>
                  <p className="text-[11px] font-medium leading-4 text-[#6a7282]">
                    {item.quantity} × {formatPrice(item.price)} EGP
                  </p>
                </div>

                <span className="shrink-0 text-[12px] font-semibold leading-5 text-[#101828]">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-start gap-3 rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-3 py-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
              <Truck className="size-4" aria-hidden="true" />
            </span>

            <div>
              <p className="text-[13px] font-semibold leading-5 text-[#364153]">
                Shipping calculated at checkout
              </p>
              <p className="text-[12px] font-medium leading-4 text-[#6a7282]">
                Add items to see delivery options
              </p>
            </div>
          </div>
        )}

        <dl className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[14px] font-medium leading-5 text-[#4a5565]">
              Subtotal
            </dt>
            <dd className="text-[14px] font-semibold leading-5 text-[#101828]">
              {formatPrice(subtotal)} EGP
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-[14px] font-medium leading-5 text-[#4a5565]">
              {items ? (
                <Truck className="size-3.5 text-[#6a7282]" aria-hidden="true" />
              ) : null}
              Shipping
            </dt>
            <dd className="text-[14px] font-semibold leading-5 text-[#16a34a]">
              {shipping === null
                ? <span className="flex items-center gap-1 text-[#6a7282]">Calculated at checkout <Info className="size-3.5" aria-hidden="true" /></span>
                : shipping === 0
                ? "FREE"
                : `${formatPrice(shipping)} EGP`}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between gap-4 border-t border-[#e5e7eb] pt-3">
          <span className="text-[16px] font-bold leading-6 text-[#101828]">
            {shipping === null ? "Estimated Total" : "Total"}
          </span>
          <span className="whitespace-nowrap text-[22px] font-bold leading-7 text-[#101828]">
            {formatPrice(total)}{" "}
            <span className="ml-1 text-[12px] font-medium text-[#6a7282]">
              EGP
            </span>
          </span>
        </div>

        {showPromo ? (
          <div className="flex flex-col gap-2">
            {promoApplied ? (
              <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#bbf7d0] bg-[#f0fdf4] px-3 py-2.5">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#15803d]">
                  <Tag className="size-3.5" aria-hidden="true" />
                  Promo code applied
                </span>
              </div>
            ) : isPromoOpen ? (
              <>
                <div className="flex gap-2">
                  <label htmlFor="promo-code" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="promo-code"
                    value={promoCode}
                    onChange={(event) => {
                      setPromoCode(event.target.value);
                      setPromoStatus("idle");
                      setPromoError("");
                    }}
                    placeholder="Enter promo code"
                    disabled={promoStatus === "applying"}
                    className="h-10 min-w-0 flex-1 rounded-[8px] border border-[#e5e7eb] bg-white px-3 text-[14px] font-medium text-[#364153] outline-none transition-colors placeholder:text-[#99a1af] focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/15 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => void handleApplyPromo()}
                    disabled={promoStatus === "applying"}
                    className="h-10 shrink-0 cursor-pointer rounded-[8px] bg-[#16a34a] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {promoStatus === "applying" ? "Applying..." : "Apply"}
                  </button>
                </div>

                {promoStatus === "success" ? (
                  <p className="text-[12px] font-medium text-[#15803d]">
                    Promo code applied successfully.
                  </p>
                ) : null}
                {promoStatus === "error" ? (
                  <p className="text-[12px] font-medium text-[#dc2626]">
                    {promoError}
                  </p>
                ) : null}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsPromoOpen(true)}
                className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#e5e7eb] bg-white text-[13px] font-medium text-[#4a5565] transition-colors hover:border-[#16a34a] hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
              >
                <Tag className="size-4" aria-hidden="true" />
                Apply Promo Code
              </button>
            )}
          </div>
        ) : null}

        {onCheckout ? (
          <button
            type="button"
            onClick={onCheckout}
            disabled={checkoutDisabled}
            className={`flex h-11 w-full items-center justify-center gap-2 rounded-[8px] text-[14px] font-semibold text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] ${
              checkoutDisabled
                ? "bg-[#94c7a5] cursor-not-allowed"
                : "bg-[#16a34a] cursor-pointer hover:bg-[#15803d]"
            }`}
          >
            {checkoutIcon ?? <Lock className="size-4" aria-hidden="true" />}
            {checkoutLabel}
          </button>
        ) : (
          <Link
            href={checkoutHref}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#16a34a] text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            {checkoutIcon ?? <Lock className="size-4" aria-hidden="true" />}
            {checkoutLabel}
          </Link>
        )}

        <div className="flex items-center justify-center gap-4 text-[12px] font-medium text-[#6a7282]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck
              className="size-3.5 text-[#16a34a]"
              aria-hidden="true"
            />
            Secure
          </span>
          <span className="h-3 w-px bg-[#e5e7eb]" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <Zap className="size-3.5 text-[#2b7fff]" aria-hidden="true" />
            Fast Delivery
          </span>
          <span className="h-3 w-px bg-[#e5e7eb]" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-[2px] bg-[#ff6900]"
              aria-hidden="true"
            />
            Easy Returns
          </span>
        </div>

        {showContinue ? (
          <Link
            href={continueHref}
            className="mx-auto flex items-center gap-1.5 text-[13px] font-semibold text-[#16a34a] transition-colors hover:text-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {continueLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
