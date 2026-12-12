"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import ProductCard from "../ProductCard/ProductCard";
import { useProductActions } from "@/lib/api/hooks";

/**
 * Products shown in Figma node 24:2653 (desktop 24:2653, tablet 24:3443,
 * mobile 24:4218). Expects real products with backend IDs from the API.
 */
interface RelatedProduct {
  productId: string;
  stock: number;
  id: string;
  image: string;
  category: string;
  title: string;
  rating: number;
  reviews: number;
  price: number;
  oldPrice?: number;
  href: string;
}

interface RelatedProductsProps {
  products?: RelatedProduct[];
}

const navButtonClassName =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f3f4f6] transition-colors duration-200 hover:bg-[#e5e7eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] disabled:cursor-not-allowed disabled:hover:bg-[#f3f4f6]";

export default function RelatedProducts({
  products: related,
}: RelatedProductsProps) {
  const products = related ?? [];
  const trackRef = useRef<HTMLUListElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const {
    isWishlisted,
    isCartPending,
    isWishlistPending,
    addToCart,
    toggleWishlist,
  } = useProductActions();

  // Keeps the arrows disabled at the beginning and at the end of the list.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      setCanScrollPrev(track.scrollLeft > 1);
      setCanScrollNext(track.scrollLeft < max - 1);
    };

    sync();
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);

    return () => {
      track.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const firstCard = track?.firstElementChild as HTMLElement | null;
    if (!track || !firstCard) return;

    const styles = getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
    const step = firstCard.getBoundingClientRect().width + gap;
    const max = track.scrollWidth - track.clientWidth;
    const target = Math.min(
      max,
      Math.max(0, track.scrollLeft + direction * step),
    );

    track.scrollTo({ left: target, behavior: "smooth" });
  };

  const handleToggleWishlist = (product: RelatedProduct) => {
    if (!product.productId) return;
    void toggleWishlist(product.productId, product.title);
  };

  const handleAddToCart = (product: RelatedProduct) => {
    if (!product.productId) return;
    void addToCart(product.productId, product.title, 1, product.stock);
  };

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="py-10 w-full font-(family-name:--font-exo)">
      <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-6 px-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-8 w-1.5 shrink-0 rounded-full bg-linear-to-b from-[#00bc7d] to-[#007a55]"
            />
            <h2 className="text-[24px] leading-[32px] font-bold whitespace-nowrap text-[#1e2939]">
              You May Also <span className="text-[#009966]">Like</span>
            </h2>
          </div>

          <div className="flex items-start gap-2">
            <button
              type="button"
              aria-label="Previous products"
              aria-controls="related-products-track"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              className={navButtonClassName}
            >
              <Image
                src="/related-products/icons/chevron-left.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
                className="h-4 w-5"
              />
            </button>
            <button
              type="button"
              aria-label="Next products"
              aria-controls="related-products-track"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              className={navButtonClassName}
            >
              <Image
                src="/related-products/icons/chevron-right.svg"
                alt=""
                width={20}
                height={16}
                unoptimized
                className="h-4 w-5"
              />
            </button>
          </div>
        </div>

        <ul
          ref={trackRef}
          id="related-products-track"
          aria-label="Related products"
          className="flex w-full snap-x snap-mandatory items-start gap-[10px] overflow-x-auto scroll-smooth sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <li
              key={product.productId}
              className="w-full shrink-0 snap-start sm:w-[calc((100%-16px)/2)] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-48px)/4)] xl:w-[calc((100%-64px)/5)]"
            >
              <ProductCard
                image={product.image}
                category={product.category}
                title={product.title}
                rating={product.rating}
                reviews={product.reviews}
                price={product.price}
                oldPrice={product.oldPrice}
                href={product.href}
                wishlisted={isWishlisted(product.productId)}
                cartPending={isCartPending(product.productId)}
                wishlistPending={isWishlistPending(product.productId)}
                onAddToCart={() => handleAddToCart(product)}
                onToggleWishlist={() => handleToggleWishlist(product)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}