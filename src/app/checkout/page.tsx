"use client";

import { notify } from "@/lib/notifications";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  Check,
  ClipboardList,
  CreditCard,
  Home,
  Info,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  X,
} from "lucide-react";

import Features2 from "../_components/Features2/Features2";
import OrderSummary from "../_components/OrderSummary/OrderSummary";
import PageHero from "../_components/PageHero/PageHero";
import { useAuth } from "@/context/AuthContext";
import { rememberCheckout } from "@/lib/checkout-notifications";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api/services";
import { getApiErrorMessage } from "@/lib/api/client";

const fieldBase =
  "h-11 w-full rounded-[8px] border bg-white text-[14px] font-medium text-[#364153] outline-none transition-colors placeholder:text-[#99a1af] focus:ring-2 focus:ring-[#16a34a]/15";

interface SavedAddress {
  id: string;
  name: string;
  city: string;
  details: string;
  phone: string;
}

// Only ever leave the site for Stripe's hosted checkout page.
function isTrustedCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    items,
    cartId,
    subtotal,
    total,
    isLoading: cartLoading,
    error: cartError,
    fetchCart,
  } = useCart();

  const [addressMode, setAddressMode] = useState<"saved" | "custom" | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState<string | null>(null);
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const [city, setCity] = useState("");
  const [street, setStreet] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);

  // Fetch the signed-in user's saved addresses (Postman: GET /addresses).
  const loadAddresses = useCallback(async () => {
    // Yield before touching state so this can be called safely from effects.
    await Promise.resolve();

    setAddressesLoading(true);
    setAddressesError(null);

    try {
      const response = await api.addresses.getUserAddresses();

      const mapped: SavedAddress[] = response.data.map((address) => ({
        id: address._id,
        name: address.name,
        city: address.city,
        details: address.details,
        phone: address.phone,
      }));

      setAddresses(mapped);
      if (mapped.length > 0) {
        setSelectedAddressId((current) => current ?? mapped[0].id);
        setAddressMode((current) => current ?? "saved");
      }
    } catch (err) {
      setAddressesError(getApiErrorMessage(err));
    } finally {
      setAddressesLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void loadAddresses();
    }, 0);

    return () => window.clearTimeout(initialFetch);
  }, [loadAddresses]);

  // Keep cart totals in sync with the backend when checkout opens.
  useEffect(() => {
    const initialFetch = window.setTimeout(() => {
      void fetchCart();
    }, 0);

    return () => window.clearTimeout(initialFetch);
  }, [fetchCart]);

  // Redirect to cart if empty (after cart is loaded)
  useEffect(() => {
    if (!cartLoading && items.length === 0 && !isOrderPlaced) {
      if (user && !cartError) notify.warning("Your cart is empty.");
      router.push("/cart");
    }
  }, [cartLoading, items.length, router, isOrderPlaced, user, cartError]);

  const handlePlaceOrder = async () => {
    if (addressMode === null) {
      setErrors({ address: "Please select a shipping address." });
      notify.warning("Choose a delivery address before placing your order.");
      return;
    }

    let shippingAddress: { details: string; phone: string; city: string };

    if (addressMode === "saved") {
      const selectedAddress = addresses.find(
        (address) => address.id === selectedAddressId,
      );

      if (!selectedAddress) {
        setErrors({ address: "Please select a saved address." });
        notify.warning("Choose a delivery address before placing your order.");
        return;
      }

      shippingAddress = {
        details: selectedAddress.details,
        phone: selectedAddress.phone,
        city: selectedAddress.city,
      };
    } else {
      const nextErrors: Record<string, string> = {};

      if (!city.trim()) nextErrors.city = "City is required.";
      if (!street.trim()) nextErrors.street = "Street address is required.";
      if (!phone.trim()) {
        nextErrors.phone = "Phone number is required.";
      } else if (!/^01[0-9]{9}$/.test(phone.trim())) {
        nextErrors.phone =
          "Please enter a valid Egyptian phone number (01xxxxxxxxx).";
      }

      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) {
        notify.warning("Check your shipping address and phone number.");
        return;
      }

      shippingAddress = {
        details: street.trim(),
        phone: phone.trim(),
        city: city.trim(),
      };
    }

    if (!cartId) {
      notify.warning("Your cart is not ready for checkout.");
      setOrderError(
        "Your cart is not ready yet. Please refresh the page and try again.",
      );
      return;
    }

    setIsPlacingOrder(true);
    setOrderError(null);

    try {
      if (payment === "cod") {
        // Postman: POST /api/v2/orders/:cartId with { shippingAddress }.
        const order = await api.orders.createCashOrder(cartId, { shippingAddress });
        if (!order?.data?._id) throw new Error("Missing order confirmation.");
        notify.success("Order placed successfully.");
        // The backend clears the cart after a successful order. Mark success
        // before refetching so the empty-cart redirect cannot interrupt it.
        setIsOrderPlaced(true);
        await fetchCart();
      } else {
        // Postman: POST /api/v1/orders/checkout-session/:cartId?url=... (the server sets url).
        const response = await api.orders.createCheckoutSession(cartId, { shippingAddress });

        const sessionUrl = response.session?.url;
        if (!isTrustedCheckoutUrl(sessionUrl)) {
          notify.error("Could not start online checkout.");
          setOrderError(
            "The payment provider did not return a checkout URL. Please try again.",
          );
          return;
        }

        if (user) rememberCheckout(user._id, items);
        window.location.href = sessionUrl;
      }
    } catch (err) {
      notify.failure(err, payment === "cod"
        ? "Could not place your order. Please try again."
        : "Could not start online checkout. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const orderSummaryItems = items.map((item) => ({
    image: item.imageCover,
    title: item.title,
    quantity: item.quantity,
    price: item.priceAfterDiscount ?? item.price,
  }));

  const itemCount = orderSummaryItems.reduce((sum, item) => sum + item.quantity, 0);

  const orderSuccessDialog = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="relative w-full max-w-[420px] rounded-[16px] bg-white p-6 text-center font-[family-name:var(--font-exo)] shadow-2xl">
        <button
          type="button"
          onClick={() => {
            router.push("/orders");
          }}
          aria-label="Close"
          className="absolute right-4 top-4 flex size-8 cursor-pointer items-center justify-center rounded-full text-[#6a7282] transition-colors hover:bg-[#f3f4f6] hover:text-[#101828] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#f0fdf4] text-[#16a34a]">
          <Check className="size-8" aria-hidden="true" />
        </span>

        <h2
          id="order-success-title"
          className="mt-4 text-[20px] font-bold leading-7 text-[#101828]"
        >
          Order placed successfully
        </h2>
        <p className="mt-2 text-[14px] font-medium leading-6 text-[#6a7282]">
          Thank you for shopping with FreshCart. We&apos;ll send you an update
          once your order is on the way.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <Link
            href="/orders"
            className="flex h-11 items-center justify-center rounded-[8px] bg-[#16a34a] text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            View My Orders
          </Link>
          <Link
            href="/products"
            className="flex h-11 items-center justify-center rounded-[8px] border border-[#e5e7eb] text-[14px] font-semibold text-[#364153] transition-colors hover:bg-[#f9fafb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );

  // The backend clears the cart after checkout, so show the confirmation
  // before the empty-cart state can take over.
  if (isOrderPlaced) {
    return <>{orderSuccessDialog}</>;
  }

  // Show loading state while cart is loading
  if (cartLoading) {
    return (
      <div className="w-full bg-[#f9fafb] pb-12 font-[family-name:var(--font-exo)]">
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
        </div>
      </div>
    );
  }

  // If cart is empty, show empty state (the useEffect will redirect)
  if (items.length === 0) {
    return (
      <div className="w-full bg-[#f9fafb] pb-12 font-[family-name:var(--font-exo)]">
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-[#f0fdf4] text-[#16a34a]">
            <ShoppingCart className="size-7" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-[20px] font-bold leading-7 text-[#101828]">
            Your cart is empty
          </h2>
          <p className="mt-2 max-w-[380px] text-[14px] font-medium leading-6 text-[#6a7282]">
            Redirecting to cart...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
        icon={<ClipboardList className="size-5" aria-hidden="true" />}
        title="Complete Your Order"
        subtitle="Review your items and complete your purchase"
      />

      <div className="w-full bg-[#f9fafb] pb-12 font-[family-name:var(--font-exo)]">
        <div className="mx-auto grid w-full max-w-[1536px] grid-cols-1 items-start gap-6 px-4 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="flex min-w-0 flex-col gap-5">
            {/* Shipping address */}
            <section className="overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
              <header className="flex items-start gap-3 bg-[linear-gradient(90deg,#16a34a_0%,#15803d_100%)] px-5 py-4">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-white/15 text-white">
                  <Home className="size-4" aria-hidden="true" />
                </span>

                <div>
                  <h2 className="text-[17px] font-bold leading-6 text-white">
                    Shipping Address
                  </h2>
                  <p className="text-[13px] font-medium leading-5 text-white/80">
                    Where should we deliver your order?
                  </p>
                </div>
              </header>

              <div className="flex flex-col gap-5 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-[2px] bg-[#16a34a]"
                      aria-hidden="true"
                    />
                    <h3 className="text-[14px] font-semibold leading-5 text-[#364153]">
                      Saved Addresses
                    </h3>
                  </div>
                  <p className="mt-1 text-[13px] font-medium leading-5 text-[#6a7282]">
                    Select a saved address or enter a new one below
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {addressesLoading ? (
                    <div className="flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-3 text-[13px] font-medium text-[#6a7282]">
                      <span className="size-4 animate-spin rounded-full border-2 border-[#16a34a] border-t-transparent" />
                      Loading saved addresses...
                    </div>
                  ) : addressesError ? (
                    <div className="flex flex-col gap-2 rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3 py-3 text-[13px] font-medium text-[#dc2626]">
                      <span>{addressesError}</span>
                      <button
                        type="button"
                        onClick={() => void loadAddresses()}
                        className="w-fit cursor-pointer rounded-[6px] bg-[#dc2626] px-3 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-[#b91c1c]"
                      >
                        Retry
                      </button>
                    </div>
                  ) : addresses.length === 0 ? (
                    <p className="rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-3 text-[13px] font-medium text-[#6a7282]">
                      No saved addresses yet. Add one from your profile or use a
                      different address below.
                    </p>
                  ) : (
                    addresses.map((address) => {
                      const isSelected =
                        addressMode === "saved" &&
                        selectedAddressId === address.id;

                      return (
                        <button
                          key={address.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(address.id);
                            setAddressMode("saved");
                            setErrors((current) => {
                              const next = { ...current };
                              delete next.address;
                              return next;
                            });
                          }}
                          aria-pressed={isSelected}
                          className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border bg-white px-3 py-3 text-left transition-colors ${
                            isSelected
                              ? "border-[#16a34a] ring-1 ring-[#16a34a]/20"
                              : "border-[#e5e7eb] hover:border-[#16a34a]/50"
                          }`}
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-[#f3f4f6] text-[#4a5565]">
                            <MapPin className="size-4" aria-hidden="true" />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block text-[14px] font-semibold leading-5 text-[#101828]">
                              {address.name}
                            </span>
                            <span className="block text-[12px] font-medium leading-4 text-[#6a7282]">
                              {address.details}
                            </span>
                            <span className="mt-1 flex flex-wrap items-center gap-3 text-[12px] font-medium leading-4 text-[#6a7282]">
                              <span className="flex items-center gap-1">
                                <Phone className="size-3" aria-hidden="true" />
                                {address.phone}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="size-3" aria-hidden="true" />
                                {address.city}
                              </span>
                            </span>
                          </span>

                          <span
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                              isSelected
                                ? "border-[#16a34a] bg-[#16a34a] text-white"
                                : "border-[#d1d5dc] text-transparent"
                            }`}
                          >
                            <Check className="size-3" aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setAddressMode("custom");
                      setErrors((current) => {
                        const next = { ...current };
                        delete next.address;
                        return next;
                      });
                    }}
                    aria-pressed={addressMode === "custom"}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border-2 border-dashed px-3 py-3 text-left transition-colors ${
                      addressMode === "custom"
                        ? "border-[#16a34a] bg-[#f0fdf4]"
                        : "border-[#86efac] bg-[#f0fdf4]/60 hover:bg-[#f0fdf4]"
                    }`}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#16a34a] text-white">
                      <Plus className="size-4" aria-hidden="true" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold leading-5 text-[#15803d]">
                        Use a different address
                      </span>
                      <span className="block text-[12px] font-medium leading-4 text-[#16a34a]">
                        Enter a new shipping address manually
                      </span>
                    </span>
                  </button>
                </div>

                {errors.address ? (
                  <p className="text-[12px] font-medium text-[#dc2626]">
                    {errors.address}
                  </p>
                ) : null}

                <div className="flex items-start gap-3 rounded-[10px] bg-[#f0fdf4] px-4 py-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#2b7fff] text-white">
                    <Info className="size-3" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold leading-5 text-[#2b7fff]">
                      Delivery Information
                    </p>
                    <p className="text-[12px] font-medium leading-4 text-[#2b7fff]/90">
                      Please ensure your address is accurate for smooth delivery
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-city"
                      className="text-[13px] font-semibold leading-5 text-[#364153]"
                    >
                      City <span className="text-[#fb2c36]">*</span>
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                        <MapPin className="size-3.5" aria-hidden="true" />
                      </span>
                      <input
                        id="checkout-city"
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        placeholder="e.g. Cairo, Alexandria, Giza"
                        aria-invalid={Boolean(errors.city)}
                        className={`${fieldBase} pl-12 pr-3 ${
                          errors.city
                            ? "border-[#ef4444]"
                            : "border-[#e5e7eb] focus:border-[#16a34a]"
                        }`}
                      />
                    </div>
                    {errors.city ? (
                      <p className="text-[12px] font-medium text-[#dc2626]">
                        {errors.city}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-street"
                      className="text-[13px] font-semibold leading-5 text-[#364153]"
                    >
                      Street Address <span className="text-[#fb2c36]">*</span>
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-3 flex size-6 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                        <Home className="size-3.5" aria-hidden="true" />
                      </span>
                      <textarea
                        id="checkout-street"
                        value={street}
                        onChange={(event) => setStreet(event.target.value)}
                        placeholder="Street name, building number, floor, apartment..."
                        rows={4}
                        aria-invalid={Boolean(errors.street)}
                        className={`w-full resize-none rounded-[8px] border bg-white py-3 pl-12 pr-3 text-[14px] font-medium text-[#364153] outline-none transition-colors placeholder:text-[#99a1af] focus:ring-2 focus:ring-[#16a34a]/15 ${
                          errors.street
                            ? "border-[#ef4444]"
                            : "border-[#e5e7eb] focus:border-[#16a34a]"
                        }`}
                      />
                    </div>
                    {errors.street ? (
                      <p className="text-[12px] font-medium text-[#dc2626]">
                        {errors.street}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checkout-phone"
                      className="text-[13px] font-semibold leading-5 text-[#364153]"
                    >
                      Phone Number <span className="text-[#fb2c36]">*</span>
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-[6px] bg-[#f3f4f6] text-[#6a7282]">
                        <Phone className="size-3.5" aria-hidden="true" />
                      </span>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="01xxxxxxxxx"
                        aria-invalid={Boolean(errors.phone)}
                        className={`${fieldBase} pl-12 pr-32 ${
                          errors.phone
                            ? "border-[#ef4444]"
                            : "border-[#e5e7eb] focus:border-[#16a34a]"
                        }`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#99a1af]">
                        Egyptian numbers only
                      </span>
                    </div>
                    {errors.phone ? (
                      <p className="text-[12px] font-medium text-[#dc2626]">
                        {errors.phone}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
              <header className="flex items-start gap-3 bg-[linear-gradient(90deg,#16a34a_0%,#15803d_100%)] px-5 py-4">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-white/15 text-white">
                  <CreditCard className="size-4" aria-hidden="true" />
                </span>

                <div>
                  <h2 className="text-[17px] font-bold leading-6 text-white">
                    Payment Method
                  </h2>
                  <p className="text-[13px] font-medium leading-5 text-white/80">
                    Choose how you&apos;d like to pay
                  </p>
                </div>
              </header>

              <div className="flex flex-col gap-3 p-5">
                <button
                  type="button"
                  onClick={() => setPayment("cod")}
                  aria-pressed={payment === "cod"}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border bg-white px-4 py-4 text-left transition-colors ${
                    payment === "cod"
                      ? "border-[#16a34a] bg-[linear-gradient(90deg,#f0fdf4_0%,#ffffff_100%)] ring-1 ring-[#16a34a]/20"
                      : "border-[#e5e7eb] hover:border-[#16a34a]/50"
                  }`}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#16a34a] text-white">
                    <Banknote className="size-5" aria-hidden="true" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-5 text-[#101828]">
                      Cash on Delivery
                    </span>
                    <span className="block text-[12px] font-medium leading-4 text-[#6a7282]">
                      Pay when your order arrives at your doorstep
                    </span>
                  </span>

                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      payment === "cod"
                        ? "border-[#16a34a] bg-[#16a34a] text-white"
                        : "border-[#d1d5dc] text-transparent"
                    }`}
                  >
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPayment("online")}
                  aria-pressed={payment === "online"}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border bg-white px-4 py-4 text-left transition-colors ${
                    payment === "online"
                      ? "border-[#16a34a] bg-[linear-gradient(90deg,#f0fdf4_0%,#ffffff_100%)] ring-1 ring-[#16a34a]/20"
                      : "border-[#e5e7eb] hover:border-[#16a34a]/50"
                  }`}
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] ${
                      payment === "online"
                        ? "bg-[#16a34a] text-white"
                        : "bg-[#f3f4f6] text-[#6a7282]"
                    }`}
                  >
                    <CreditCard className="size-5" aria-hidden="true" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-5 text-[#101828]">
                      Pay Online
                    </span>
                    <span className="block text-[12px] font-medium leading-4 text-[#6a7282]">
                      Secure payment with Credit/Debit Card via Stripe
                    </span>
                    <span className="mt-1.5 flex items-center gap-1">
                      <span className="flex h-3.5 w-6 items-center justify-center rounded-[2px] bg-[#1a1f71] text-[7px] font-bold italic text-white">
                        VISA
                      </span>
                      <span className="flex h-3.5 w-6 items-center justify-center rounded-[2px] bg-[#eb001b] text-[7px] font-bold text-white">
                        MC
                      </span>
                      <span className="flex h-3.5 w-6 items-center justify-center rounded-[2px] bg-[#2e77bc] text-[7px] font-bold text-white">
                        AMEX
                      </span>
                    </span>
                  </span>

                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      payment === "online"
                        ? "border-[#16a34a] bg-[#16a34a] text-white"
                        : "border-[#d1d5dc] text-transparent"
                    }`}
                  >
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                </button>

                <div className="flex items-start gap-3 rounded-[10px] bg-[#f0fdf4] px-4 py-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                    <ShieldCheck className="size-3" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold leading-5 text-[#15803d]">
                      Secure &amp; Encrypted
                    </p>
                    <p className="text-[12px] font-medium leading-4 text-[#16a34a]">
                      Your payment info is protected with 256-bit SSL encryption
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-3 lg:sticky lg:top-[96px]">
            <Link
              href="/cart"
              className="flex items-center justify-end gap-1.5 text-[13px] font-semibold text-[#16a34a] transition-colors hover:text-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Cart
            </Link>

            <OrderSummary
              itemCount={itemCount}
              subtotal={subtotal}
              shipping={null}
              total={total}
              items={orderSummaryItems}
              showPromo={false}
              showContinue={false}
              checkoutLabel="Place Order"
              checkoutIcon={<ShoppingBag className="size-4" aria-hidden="true" />}
              onCheckout={handlePlaceOrder}
              checkoutDisabled={isPlacingOrder || cartLoading}
            />

            {orderError && (
              <p className="text-[13px] font-medium text-[#dc2626] text-center">{orderError}</p>
            )}
          </div>
        </div>
      </div>

      <Features2 />
    </>
  );
}
