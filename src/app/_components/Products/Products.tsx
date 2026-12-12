"use client";

import ProductCard from "../ProductCard/ProductCard";
import { useApiQuery, useProductActions } from "@/lib/api/hooks";
import { api } from "@/lib/api/services";
import type { ApiPaginatedResponse, ApiProduct } from "@/lib/api/types";
import { buildProductUrl } from "@/lib/product-url";

interface ProductCardData {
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

function toCardData(product: ApiProduct): ProductCardData {
  const price = product.priceAfterDiscount ?? product.price;

  return {
    productId: product._id,
    stock: product.quantity,
    id: product.slug ?? product._id,
    image: product.imageCover,
    category: product.category?.name ?? "",
    title: product.title,
    rating: product.ratingsAverage,
    reviews: product.ratingsQuantity,
    price,
    oldPrice: product.priceAfterDiscount !== undefined ? product.price : undefined,
    href: buildProductUrl(product.slug ?? product._id, product._id),
  };
}

export default function Products() {
  const { data, error, isLoading, refetch } = useApiQuery<
    ApiPaginatedResponse<ApiProduct>
  >(
    ["products", "featured"],
    () => api.products.getAll(),
  );
  const {
    isWishlisted,
    isCartPending,
    isWishlistPending,
    addToCart,
    toggleWishlist,
  } = useProductActions();

  const products = (data?.data ?? []).map(toCardData);

  return (
    <section className="w-full font-(family-name:--font-exo) py-10">
      <div className="mx-auto flex w-full max-w-384 flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 my-8">
          <span className="h-8 w-1.5 shrink-0 rounded-full bg-linear-to-b from-[#00bc7d] to-[#007a55]" />

          <h2 className="text-[30px] font-bold leading-9 whitespace-nowrap text-[#1e2939]">
            Featured <span className="text-[#009966]">Products</span>
          </h2>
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
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-[16px] font-medium text-[#6a7282]">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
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
  );
}
