"use client";

import Image from "next/image";
import { useState } from "react";

import { useProductActions } from "@/lib/api/hooks";

export interface ProductActionsProps {
  /** Backend product id used by the cart and wishlist endpoints. */
  productId?: string;
  /** Product title used in success/error feedback. */
  title?: string;
  /** Unit price in EGP. */
  price: number;
  /** Available stock, used as the maximum selectable quantity. */
  stock: number;
  onAddToCart?: (quantity: number) => void;
  onBuyNow?: (quantity: number) => void;
}

const iconClass = "h-4 w-5 shrink-0";

const formatTotal = (value: number) => `${value.toFixed(2)} EGP`;

export default function ProductActions({
  productId,
  title = "Product",
  price,
  stock,
  onAddToCart,
  onBuyNow,
}: ProductActionsProps) {
  const [quantity, setQuantity] = useState(1);

  const {
    isWishlisted,
    isCartPending,
    isWishlistPending,
    addToCart,
    toggleWishlist,
  } = useProductActions();

  const wishlisted = productId ? isWishlisted(productId) : false;
  const cartPending = productId ? isCartPending(productId) : false;
  const wishlistPending = productId ? isWishlistPending(productId) : false;

  const total = price * quantity;

  const decreaseQuantity = () =>
    setQuantity((current) => Math.max(1, current - 1));

  const increaseQuantity = () =>
    setQuantity((current) => Math.min(stock, current + 1));

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(quantity);
      return;
    }

    if (!productId || cartPending) return;
    void addToCart(productId, title, quantity, stock);
  };

  const handleToggleWishlist = () => {
    if (!productId || wishlistPending) return;
    void toggleWishlist(productId, title);
  };

  return (
    <>
      <div className="mt-6">
        <div className="text-[14px] leading-[20px] font-medium text-[#364153]">
          Quantity
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="flex items-center rounded-[8px] border-2 border-[#e5e7eb]">
            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="flex w-[52px] items-center justify-center pt-[15px] pb-[17px] transition-colors duration-200 enabled:cursor-pointer enabled:hover:bg-[#f9fafb] enabled:active:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Image
                src="/product-info/icons/minus.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
                className={iconClass}
              />
            </button>
            <div
              aria-live="polite"
              className="w-16 pr-[15px] text-center text-[18px] leading-[28px] font-medium text-[#364153]"
            >
              {quantity}
            </div>
            <button
              type="button"
              onClick={increaseQuantity}
              disabled={quantity >= stock}
              aria-label="Increase quantity"
              className="flex w-[52px] items-center justify-center pt-[15px] pb-[17px] transition-colors duration-200 enabled:cursor-pointer enabled:hover:bg-[#f9fafb] enabled:active:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Image
                src="/product-info/icons/plus.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
                className={iconClass}
              />
            </button>
          </div>
          <span className="text-[14px] leading-[20px] font-medium text-[#6a7282]">
            {stock} available
          </span>
        </div>
      </div>

      <div className="mt-6 flex h-16 items-center justify-between rounded-[8px] bg-[#f9fafb] p-4">
        <span className="text-[16px] leading-[24px] font-medium text-[#4a5565]">
          Total Price:
        </span>
        <span
          aria-live="polite"
          className="text-[24px] leading-[32px] font-bold text-[#16a34a]"
        >
          {formatTotal(total)}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={cartPending}
          aria-busy={cartPending}
          className="flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#16a34a] px-6 shadow-[0_10px_15px_-3px_rgba(22,163,74,0.25),0_4px_6px_-4px_rgba(22,163,74,0.25)] transition-colors duration-200 hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {cartPending ? (
            <span
              className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            <Image
              src="/product-info/icons/cart.svg"
              alt=""
              width={20}
              height={16}
              unoptimized
              className={iconClass}
            />
          )}
          <span className="text-[16px] leading-[24px] font-medium whitespace-nowrap text-white">
            Add to Cart
          </span>
        </button>
        <button
          type="button"
          onClick={() => onBuyNow?.(quantity)}
          className="flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#101828] px-6 transition-colors duration-200 hover:bg-[#1d2939] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
        >
          <Image
            src="/product-info/icons/bolt.svg"
            alt=""
            width={20}
            height={17}
            unoptimized
            className={iconClass}
          />
          <span className="text-[16px] leading-[24px] font-medium whitespace-nowrap text-white">
            Buy Now
          </span>
        </button>
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={wishlistPending}
          aria-busy={wishlistPending}
          aria-pressed={wishlisted}
          className={`flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border-2 px-[18px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:opacity-70 ${
            wishlisted
              ? "border-[#16a34a] bg-[#f0fdf4] hover:bg-[#dcfce7]"
              : "border-[#e5e7eb] hover:bg-[#f9fafb]"
          }`}
        >
          {wishlistPending ? (
            <span
              className="size-4 animate-spin rounded-full border-2 border-[#16a34a] border-t-transparent"
              aria-hidden="true"
            />
          ) : (
            <Image
              src={
                wishlisted
                  ? "/related-products/icons/heart-active.svg"
                  : "/product-info/icons/heart.svg"
              }
              alt=""
              width={20}
              height={16}
              unoptimized
              className={iconClass}
            />
          )}
          <span
            className={`text-[16px] leading-[24px] font-medium whitespace-nowrap ${
              wishlisted ? "text-[#15803d]" : "text-[#364153]"
            }`}
          >
            {wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          </span>
        </button>
        <button
          type="button"
          className="flex h-[52px] w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-[12px] border-2 border-[#e5e7eb] transition-colors duration-200 hover:bg-[#f9fafb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
        >
          <Image
            src="/product-info/icons/share.svg"
            alt=""
            width={20}
            height={16}
            unoptimized
            className="h-4 w-5"
          />
        </button>
      </div>
    </>
  );
}