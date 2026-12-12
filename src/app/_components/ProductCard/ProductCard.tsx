"use client";

import Image from "next/image";
import Link from "next/link";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export interface ProductType {
  id: string;
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  sold: number;
  price: number;
  priceAfterDiscount?: number; // not present on every product
  imageCover: string;
  images: string[];
  ratingsAverage: number;
  ratingsQuantity: number;
  category: Category;
  subcategory: Subcategory[];
  brand: Brand;
  createdAt: string; 
  updatedAt: string; 
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string; 
}

export interface ProductCardProps {
  image: string;
  imageAlt?: string;
  category: string;
  title: string;
  rating: number;
  reviews: number;
  price: number;
  oldPrice?: number;
  href: string;
  className?: string;
  /** Shows the red heart from the Figma wishlist-active state. */
  wishlisted?: boolean;
  /** Disables the buttons while a request is in flight. */
  cartPending?: boolean;
  wishlistPending?: boolean;
  onAddToCart?: () => void;
  onToggleWishlist?: () => void;
  onCompare?: () => void;
}


const actionButtonClassName =
  "flex size-[32px] cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] transition-colors duration-200 hover:bg-[#f9fafb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]";

export default function ProductCard({
  image,
  imageAlt,
  category,
  title,
  rating,
  reviews,
  price,
  oldPrice,
  href,
  className,
  wishlisted = false,
  cartPending = false,
  wishlistPending = false,
  onAddToCart,
  onToggleWishlist,
  onCompare,
}: ProductCardProps) {
  const filledStars = Math.min(5, Math.max(0, Math.floor(rating)));
  const discount =
    oldPrice && oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : 0;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white font-[family-name:var(--font-exo)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg",
        className,
      )}
    >
      <div className="relative h-[240px] w-full shrink-0 overflow-hidden bg-white">
        <Image
          src={image}
          alt={imageAlt ?? title}
          fill
          sizes="(min-width: 1536px) 275px, (min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-contain"
        />

        {discount > 0 ? (
          <span className="absolute left-[12px] top-[13px] rounded-[4px] bg-[#fb2c36] px-[8px] py-[4px] text-[12px] font-medium leading-[16px] whitespace-nowrap text-white">
            -{discount}%
          </span>
        ) : null}

        <div className="absolute right-[12px] top-[12px] flex flex-col gap-[8px]">
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-pressed={wishlisted}
            aria-busy={wishlistPending}
            disabled={wishlistPending}
            aria-label={
              wishlisted
                ? `Remove ${title} from wishlist`
                : `Add ${title} to wishlist`
            }
            className={cn(actionButtonClassName, "disabled:cursor-not-allowed disabled:opacity-60")}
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
                    : "/products/icons/heart.svg"
                }
                alt=""
                width={20}
                height={16}
                unoptimized
              />
            )}
          </button>

          <button
            type="button"
            onClick={onCompare}
            aria-label={`Compare ${title}`}
            className={actionButtonClassName}
          >
            <Image
              src="/products/icons/refresh.svg"
              alt=""
              width={20}
              height={16}
              unoptimized
            />
          </button>

          <Link
            href={href}
            aria-label={`View details for ${title}`}
            className={actionButtonClassName}
          >
            <Image
              src="/products/icons/eye.svg"
              alt=""
              width={20}
              height={16}
              unoptimized
            />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-[4px] p-[16px]">
        <p className="text-[12px] font-medium leading-[16px] text-[#6a7282]">
          {category}
        </p>

        <Link
          href={href}
          className="line-clamp-2 cursor-pointer text-[16px] font-medium leading-[24px] text-[#364153] transition-colors duration-200 hover:text-[#009966] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
        >
          {title}
        </Link>

        <div className="flex items-center">
          <div className="flex shrink-0 items-start pt-[3px] pb-[5px] pr-[8px]">
            {Array.from({ length: 5 }, (_, index) => (
              <Image
                key={index}
                src={
                  index < filledStars
                    ? "/products/icons/star-filled.svg"
                    : "/products/icons/star-empty.svg"
                }
                alt=""
                width={20}
                height={16}
                unoptimized
                className="h-4 w-5 shrink-0"
              />
            ))}
          </div>

          <span className="text-[12px] font-medium leading-[16px] whitespace-nowrap text-[#6a7282]">
            {rating} ({reviews})
          </span>
        </div>

        <div className="flex items-center justify-between pt-[4px]">
          <div className="flex items-center gap-[8px]">
            <span
              className={cn(
                "text-[18px] font-bold leading-[28px] whitespace-nowrap",
                oldPrice ? "text-[#16a34a]" : "text-[#1e2939]",
              )}
            >
              {price} EGP
            </span>

            {oldPrice ? (
              <span className="text-[14px] font-medium leading-[20px] whitespace-nowrap text-[#6a7282] line-through">
                {oldPrice} EGP
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onAddToCart}
            disabled={cartPending}
            aria-busy={cartPending}
            aria-label={`Add ${title} to cart`}
            className="flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#16a34a] transition-colors duration-200 hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {cartPending ? (
              <span
                className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
            ) : (
              <Image
                src="/products/icons/plus.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
              />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
