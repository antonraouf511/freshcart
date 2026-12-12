"use client";

import { notifyAction } from "@/lib/notifications";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShoppingCart, Trash2 } from "lucide-react";

import CartItem from "../_components/CartItem/CartItem";
import Features2 from "../_components/Features2/Features2";
import OrderSummary from "../_components/OrderSummary/OrderSummary";
import Breadcrumbs from "../_components/Breadcrumbs/Breadcrumbs";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { buildProductUrl } from "@/lib/product-url";

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const {
    items,
    subtotal,
    total,
    isLoading,
    error,
    updateQuantity,
    removeItem,
    clearCart,
    fetchCart,
    applyCoupon,
  } = useCart();

  const itemCount = items.length;

  return (
    <>
      <main className="w-full bg-[#f9fafb] pb-20 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1536px] px-4 pt-8">
          <header className="h-[116px]">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shopping Cart" }]} />
            <div className="mt-4 flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d]"><Image src="/cart-icon.svg" alt="" width={38} height={31} aria-hidden="true" /></span>
              <h1 className="text-[30px] font-bold leading-10 text-[#101828]">Shopping Cart</h1>
            </div>
            <p className="mt-2 text-[16px] leading-6 text-[#667085]">You have <span className="font-semibold text-[#00a63e]">{itemCount} {itemCount === 1 ? "item" : "items"}</span> in your cart</p>
          </header>
          <div className="mt-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#dc2626]">{error}</p>
              <button
                type="button"
                onClick={() => void fetchCart()}
                className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
              >
                Retry
              </button>
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,2.103fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2.067fr)_minmax(0,1fr)]">
              <div className="flex min-w-0 flex-col gap-6">
                <ul className="flex flex-col gap-4">
                  {items.map((item) => (
                    <li key={item.productId}>
                      <CartItem
                        image={item.imageCover}
                        title={item.title}
                        category={item.category?.name ?? ""}
                        sku={item.productId.slice(0, 6).toUpperCase()}
                        price={item.priceAfterDiscount ?? item.price}
                        quantity={item.quantity}
                        href={buildProductUrl(item.slug ?? item.productId, item.productId)}
                        onQuantityChange={(quantity) =>
                          notifyAction(
                            () => updateQuantity(item.productId, quantity),
                            "Cart quantity updated.",
                            "Could not update the cart quantity.",
                          )
                        }
                        onRemove={() => notifyAction(
                          () => removeItem(item.productId),
                          "Product removed from cart.",
                          "Could not remove this product from your cart.",
                        )}
                      />
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] pt-6">
                  <Link
                    href="/products"
                    className="flex items-center gap-1.5 text-[13px] font-semibold text-[#16a34a] transition-colors hover:text-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Continue Shopping
                  </Link>

                  <button
                    type="button"
                    onClick={() => notifyAction(clearCart, "Cart cleared successfully.", "Could not clear your cart.")}
                    className="flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#6a7282] transition-colors hover:text-[#dc2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Clear all items
                  </button>
                </div>
              </div>

              <div className="md:sticky md:top-[96px]">
                <OrderSummary
                  variant="cart"
                  itemCount={itemCount}
                  subtotal={subtotal}
                  shipping={null}
                  total={total}
                  showPromo
                  onApplyPromo={applyCoupon}
                  promoApplied={total < subtotal}
                  checkoutHref={isAuthenticated ? "/checkout" : "/login?redirect=/cart"}
                  checkoutLabel={isAuthenticated ? "Secure Checkout" : "Login to Checkout"}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-[#f0fdf4] text-[#16a34a]">
                <ShoppingCart className="size-7" aria-hidden="true" />
              </span>

              <h2 className="mt-5 text-[20px] font-bold leading-7 text-[#101828]">
                Your cart is empty
              </h2>
              <p className="mt-2 max-w-[380px] text-[14px] font-medium leading-6 text-[#6a7282]">
                Looks like you haven&apos;t added anything yet. Browse our
                products and find something you love.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-[8px] bg-[#16a34a] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
              >
                Start Shopping
              </Link>
            </div>
          )}
          </div>
        </div>
      </main>

      <Features2 />
    </>
  );
}
