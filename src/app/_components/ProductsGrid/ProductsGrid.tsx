"use client";

import ProductCard from "../ProductCard/ProductCard";
import { useProductActions } from "@/lib/api/hooks";
import type { ApiProduct } from "@/lib/api/types";
import { buildProductUrl } from "@/lib/product-url";

/**
 * Grid of product cards. The product list is fetched on the server and passed in as props;
 * this client component only wires up the cart and wishlist buttons.
 */
export default function ProductsGrid({ products }: { products: ApiProduct[] }) {
  const {
    isWishlisted,
    isCartPending,
    isWishlistPending,
    addToCart,
    toggleWishlist,
  } = useProductActions();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          image={product.imageCover}
          category={product.category?.name ?? ""}
          title={product.title}
          rating={product.ratingsAverage}
          reviews={product.ratingsQuantity}
          price={product.priceAfterDiscount ?? product.price}
          oldPrice={
            product.priceAfterDiscount !== undefined ? product.price : undefined
          }
          href={buildProductUrl(product.slug ?? product._id, product._id)}
          wishlisted={isWishlisted(product._id)}
          cartPending={isCartPending(product._id)}
          wishlistPending={isWishlistPending(product._id)}
          onAddToCart={() =>
            void addToCart(product._id, product.title, 1, product.quantity)
          }
          onToggleWishlist={() =>
            void toggleWishlist(product._id, product.title)
          }
        />
      ))}
    </div>
  );
}
