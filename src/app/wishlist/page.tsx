"use client";

import { notify, notifyAction } from "@/lib/notifications";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";

import Features2 from "../_components/Features2/Features2";
import PageHero from "../_components/PageHero/PageHero";
import WishlistRow from "../_components/WishlistRow/WishlistRow";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { buildProductUrl } from "@/lib/product-url";

export default function WishlistPage() {
  const { items, count, isLoading, error, fetchWishlist, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();

  return (
    <>
      <PageHero
        variant="white"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
        icon={<Heart className="size-5 fill-current" aria-hidden="true" />}
        iconClassName="bg-[#fef2f2] text-[#ef4444]"
        title="My Wishlist"
        subtitle={
          <span className="text-[#6a7282]">
            {count} {count === 1 ? "item" : "items"} saved
          </span>
        }
      />

      <div className="w-full bg-white pb-12 font-[family-name:var(--font-exo)]">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#dc2626]">{error}</p>
              <button
                type="button"
                onClick={() => void fetchWishlist()}
                className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
              >
                Retry
              </button>
            </div>
          ) : items.length > 0 ? (
            <div className="overflow-hidden rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
              <div
                role="presentation"
                className="hidden grid-cols-[minmax(0,1fr)_110px_130px_190px] gap-4 bg-[#f9fafb] px-6 py-4 text-[13px] font-semibold text-[#6a7282] md:grid"
              >
                <span>Product</span>
                <span>Price</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>

              <ul>
                {items.map((item) => (
                  <WishlistRow
                    key={item.id}
                    image={item.imageCover}
                    title={item.title}
                    category={item.category?.name ?? ""}
                    price={item.priceAfterDiscount ?? item.price}
                    oldPrice={item.priceAfterDiscount ? item.price : undefined}
                    inStock={item.inStock}
                    href={buildProductUrl(item.slug ?? item.productId, item.productId)}
                    onAddToCart={() =>
                      addToCart(item.productId).catch((error) =>
                        notify.failure(error, "Could not add this product to your cart."),
                      )
                    }
                    onRemove={() => notifyAction(
                      () => removeItem(item.id),
                      "Product removed from wishlist.",
                      "Could not remove this product from your wishlist.",
                    )}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-[#fef2f2] text-[#ef4444]">
                <Heart className="size-7" aria-hidden="true" />
              </span>

              <h2 className="mt-5 text-[20px] font-bold leading-7 text-[#101828]">
                Your wishlist is empty
              </h2>
              <p className="mt-2 max-w-[380px] text-[14px] font-medium leading-6 text-[#6a7282]">
                Save your favourite products here and find them again in a
                click.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-[8px] bg-[#16a34a] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
              >
                Browse Products
              </Link>
            </div>
          )}

          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6a7282] transition-colors hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Continue Shopping
          </Link>
        </div>
      </div>

      <Features2 />
    </>
  );
}
