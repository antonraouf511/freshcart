import { notFound } from "next/navigation";

import Features2 from "../../_components/Features2/Features2";
import ProductInfo from "../../_components/ProductInfo/ProductInfo";
import ProductPath from "../../_components/ProductPath/ProductPath";
import ProductTabs from "../../_components/ProductTabs/Producttabs";
import RelatedProducts from "../../_components/RelatedProducts/RelatedProducts";
import { api } from "@/lib/api/services";
import type { ApiProduct, ApiPaginatedResponse } from "@/lib/api/types";
import { extractProductId, isValidObjectId } from "@/lib/product-url";
import { ApiError } from "@/lib/api/client";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  // Extract ObjectId from the slug-id format (e.g., "woman-shawl-6428ebc6dc1175abc65ca0b9")
  const objectId = extractProductId(`/products/${productId}`);

  if (!objectId || !isValidObjectId(objectId)) {
    notFound();
  }

  // Fetch product directly by ObjectId (backend expects ObjectId)
  let product: ApiProduct | undefined;
  try {
    const productResponse = await api.products.getById(objectId);
    product = productResponse as ApiProduct | undefined;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  if (!product) {
    notFound();
  }

  const categoryLabel = product.category?.name ?? "Women's Fashion";
  const subcategoryLabel = product.subcategory?.[0]?.name ?? categoryLabel;
  const brandLabel = product.brand?.name ?? "DeFacto";
  const price = product.priceAfterDiscount ?? product.price;

  // Fetch related products from the same category
  const productsResponse = await api.products.getAll();
  const allProducts = (productsResponse as ApiPaginatedResponse<ApiProduct>)?.data ?? [];

  const relatedProducts = allProducts
    .filter(
      (candidate) =>
        candidate._id !== product._id &&
        (product.category?._id
          ? candidate.category?._id === product.category._id
          : candidate.category?.name === product.category?.name),
    )
    .slice(0, 5)
    .map((candidate) => ({
      productId: candidate._id,
      stock: candidate.quantity,
      id: candidate.slug ?? candidate._id,
      image: candidate.imageCover,
      category: candidate.category?.name ?? "",
      title: candidate.title,
      rating: candidate.ratingsAverage,
      reviews: candidate.ratingsQuantity,
      price: candidate.priceAfterDiscount ?? candidate.price,
      oldPrice:
        candidate.priceAfterDiscount !== undefined
          ? candidate.price
          : undefined,
      href: `/products/${candidate.slug ?? candidate._id}-${candidate._id}`,
      wishlisted: false,
    }));

  return (
    <>
      <ProductPath
        category={categoryLabel}
        categoryHref={`/products?category=${product.category?._id ?? ""}`}
        subcategory={subcategoryLabel}
        subcategoryHref={`/products?category=${product.category?._id ?? ""}`}
        product={product.title}
      />
      <ProductInfo
        category={categoryLabel}
        brand={brandLabel}
        title={product.title}
        rating={product.ratingsAverage}
        reviews={product.ratingsQuantity}
        price={price}
        description={product.description ?? ""}
        stock={product.quantity}
        images={product.images?.length ? product.images : [product.imageCover]}
        productId={product._id}
      />
      <ProductTabs
        category={categoryLabel}
        subcategory={subcategoryLabel}
        brand={brandLabel}
        itemsSold={product.sold ? `${product.sold} sold` : "0 sold"}
        description={product.description ?? ""}
        reviews={product.ratingsQuantity}
        rating={product.ratingsAverage}
        productId={product._id}
      />
      <RelatedProducts products={relatedProducts} />
      <Features2 />
    </>
  );
}