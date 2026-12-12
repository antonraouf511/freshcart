"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import CatalogHero from "../_components/CatalogHero/CatalogHero";
import ProductCard from "../_components/ProductCard/ProductCard";
import Features2 from "../_components/Features2/Features2";
import { useApiQuery, useProductActions } from "@/lib/api/hooks";
import { api } from "@/lib/api/services";
import type { ApiPaginatedResponse, ApiProduct } from "@/lib/api/types";
import { buildProductUrl } from "@/lib/product-url";

function ProductsList() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";

  const { data, error, isLoading, refetch } = useApiQuery<
    ApiPaginatedResponse<ApiProduct>
  >(
    ["products", "list"],
    () => api.products.getAll(),
  );
  const {
    isWishlisted,
    isCartPending,
    isWishlistPending,
    addToCart,
    toggleWishlist,
  } = useProductActions();

  const products = data?.data ?? [];
  const visibleProducts = category
    ? products.filter((product) => product.category?._id === category)
    : products;

  const cards = visibleProducts.map((product) => ({
    productId: product._id,
    stock: product.quantity,
    id: product.slug ?? product._id,
    image: product.imageCover,
    category: product.category?.name ?? "",
    title: product.title,
    rating: product.ratingsAverage,
    reviews: product.ratingsQuantity,
    price: product.priceAfterDiscount ?? product.price,
    oldPrice:
      product.priceAfterDiscount !== undefined ? product.price : undefined,
    href: buildProductUrl(product.slug ?? product._id, product._id),
  }));

  return (
    <>
      <CatalogHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "All Products" }]}
        icon="/catalog/icons/products-hero.svg"
        title="All Products"
        subtitle="Explore our complete product collection"
        variant="green"
        padding="compact"
      />

      <section className="w-full bg-white font-[family-name:var(--font-exo)] py-8 sm:py-10">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          <div className="mb-6">
            <p className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
              Showing {visibleProducts.length} products
            </p>
          </div>

          {isLoading ? (
            <p className="py-16 text-center text-[16px] font-medium text-[#6a7282]">
              Loading products...
            </p>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#dc2626]">
                {error.message}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
              >
                Retry
              </button>
            </div>
          ) : cards.length === 0 ? (
            <p className="py-16 text-center text-[16px] font-medium text-[#6a7282]">
              No products found.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
              {cards.map((product) => (
                <ProductCard
                  key={product.productId}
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
                  onAddToCart={() =>
                    void addToCart(product.productId, product.title, 1, product.stock)
                  }
                  onToggleWishlist={() =>
                    void toggleWishlist(product.productId, product.title)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Features2 />
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsList />
    </Suspense>
  );
}
