"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";

import StatusBadge from "../StatusBadge/StatusBadge";

export type WishlistRowProps = {
  image: string;
  title: string;
  category: string;
  price: number;
  oldPrice?: number;
  inStock?: boolean;
  href: string;
  onAddToCart: () => void;
  onRemove: () => void;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function WishlistRow({
  image,
  title,
  category,
  price,
  oldPrice,
  inStock = true,
  href,
  onAddToCart,
  onRemove,
}: WishlistRowProps) {
  return (
    <li className="border-t border-[#f3f4f6] first:border-t-0">
      <div className="grid grid-cols-1 gap-4 p-4 font-[family-name:var(--font-exo)] md:grid-cols-[minmax(0,1fr)_110px_130px_190px] md:items-center md:gap-4 md:px-6 md:py-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href={href}
            aria-label={`View ${title}`}
            className="relative size-16 shrink-0 overflow-hidden rounded-[10px] bg-[#f9fafb]"
          >
            <Image
              src={image}
              alt={title}
              fill
              sizes="64px"
              className="object-contain p-1.5"
            />
          </Link>

          <div className="min-w-0">
            <Link
              href={href}
              className="line-clamp-2 text-[14px] font-semibold leading-5 text-[#364153] transition-colors hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
            >
              {title}
            </Link>
            <p className="mt-0.5 text-[12px] font-medium leading-4 text-[#99a1af]">
              {category}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 md:block">
          <span className="text-[12px] font-medium text-[#99a1af] md:hidden">
            Price
          </span>
          <div className="text-right md:text-left">
            <p className="text-[14px] font-bold leading-5 text-[#101828]">
              {formatPrice(price)} EGP
            </p>
            {oldPrice ? (
              <p className="text-[12px] font-medium leading-4 text-[#99a1af] line-through">
                {formatPrice(oldPrice)} EGP
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 md:block">
          <span className="text-[12px] font-medium text-[#99a1af] md:hidden">
            Status
          </span>
          <StatusBadge tone={inStock ? "success" : "danger"}>
            <span
              className="mr-1.5 inline-block size-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
            {inStock ? "In Stock" : "Out of Stock"}
          </StatusBadge>
        </div>

        <div className="flex items-center gap-2 md:justify-end">
          <button
            type="button"
            onClick={onAddToCart}
            disabled={!inStock}
            className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#16a34a] px-4 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] md:flex-none"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to Cart
          </button>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${title} from wishlist`}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#99a1af] transition-colors duration-200 hover:bg-[#fef2f2] hover:text-[#ef4444] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef4444]"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </li>
  );
}
