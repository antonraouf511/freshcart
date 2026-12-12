"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";

export type CartItemProps = {
  image: string;
  title: string;
  category: string;
  sku: string;
  price: number;
  quantity: number;
  href: string;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

const formatPrice = (value: number) => new Intl.NumberFormat("en-US").format(value);

export default function CartItem({ image, title, category, sku, price, quantity, href, onQuantityChange, onRemove }: CartItemProps) {
  return (
    <article className="flex min-h-[268px] gap-4 rounded-2xl border border-[#f3f4f6] bg-white p-4 font-[family-name:var(--font-exo)] shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_rgba(0,0,0,0.06)] md:min-h-[206px] md:gap-6 md:p-5">
      <div className="relative w-28 shrink-0 md:w-32">
        <Link href={href} aria-label={`View ${title}`} className="relative flex size-28 items-center justify-center overflow-hidden rounded-xl border border-[#f3f4f6] bg-gradient-to-br from-white to-[#f3f4f6] p-[13px] md:size-32">
          <span className="relative size-full"><Image src={image} alt={title} fill sizes="(max-width: 767px) 86px, 102px" className="object-contain" /></span>
        </Link>
        <span className="absolute bottom-0 left-[50px] inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#00c950] px-2.5 py-0.5 text-[11px] font-medium leading-4 text-white md:left-[65px]">
          <span aria-hidden="true">✓</span> In Stock
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <Link href={href} className="block text-[16px] font-semibold leading-[26px] text-[#101828] hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] md:text-[18px] md:leading-[29px]">{title}</Link>
          <div className="mt-2 flex items-center gap-2 text-[12px] font-medium leading-4 text-[#667085]">
            <span className="rounded-full bg-gradient-to-r from-[#f0fdf4] to-[#f3f4f6] px-2.5 py-1 text-[#008236]">{category}</span>
            <span aria-hidden="true" className="text-[#98a2b3]">·</span>
            <span>SKU: {sku}</span>
          </div>
          <p className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="text-[18px] font-bold leading-7 text-[#00a63e] md:text-[20px]">{formatPrice(price)} EGP</span>
            <span className="text-[12px] font-medium text-[#98a2b3]">per unit</span>
          </p>
        </div>

        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div role="group" aria-label={`Quantity for ${title}`} className="flex h-[42px] w-[122px] items-center justify-between rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-1">
            <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => onQuantityChange(Math.max(1, quantity - 1))} className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-white text-[20px] leading-none text-[#667085] shadow-sm disabled:cursor-not-allowed disabled:opacity-50">−</button>
            <span aria-live="polite" className="text-[16px] font-bold text-[#101828]">{quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => onQuantityChange(Math.min(99, quantity + 1))} className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-[#16a34a] text-[22px] leading-none text-white disabled:cursor-not-allowed disabled:opacity-50">+</button>
          </div>
          <div className="flex items-end gap-4">
            <div className="text-right">
              <p className="text-[12px] font-medium leading-4 text-[#98a2b3]">Total</p>
              <p className="mt-1 whitespace-nowrap text-[20px] font-bold leading-7 text-[#101828]">{formatPrice(price * quantity)}<span className="ml-0.5 text-[12px] font-medium text-[#98a2b3]">EGP</span></p>
            </div>
            <button type="button" onClick={onRemove} aria-label={`Remove ${title} from cart`} className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-[#ffc9c9] bg-[#fef2f2] text-[#fb2c36] hover:bg-[#fee2e2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fb2c36]"><Trash2 className="size-[18px] fill-current" aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </article>
  );
}
