"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

import Breadcrumbs from "../../_components/Breadcrumbs/Breadcrumbs";
import Features2 from "../../_components/Features2/Features2";
import ProductCard from "../../_components/ProductCard/ProductCard";
import { useApiQuery, useProductActions } from "@/lib/api/hooks";
import { api } from "@/lib/api/services";
import type {
  ApiBrand,
  ApiCategory,
  ApiPaginatedResponse,
  ApiProduct,
} from "@/lib/api/types";
import { buildProductUrl } from "@/lib/product-url";

const sortOptions = [
  "Relevance",
  "Price: Low to High",
  "Price: High to Low",
];

function ProductsSearchResults() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  return <ProductsSearchContent key={initialQuery} initialQuery={initialQuery} />;
}

function ProductsSearchContent({ initialQuery }: { initialQuery: string }) {
  const actions = useProductActions();
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("Relevance");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    [],
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState("0");
  const [priceMax, setPriceMax] = useState("");
  const [page, setPage] = useState(1);

  const { data: categories, isLoading: categoriesLoading } = useApiQuery<ApiCategory[]>(
    ["categories"],
    () => api.categories.getAll(),
  );

  const { data: brands, isLoading: brandsLoading } = useApiQuery<ApiBrand[]>(
    ["brands"],
    () => api.brands.getAll(),
  );

  const {
    data: productsData,
    error: productsError,
    isLoading: productsLoading,
    refetch: refetchProducts,
  } = useApiQuery<ApiPaginatedResponse<ApiProduct>>(
    [
      "products",
      "search",
      query,
      page,
      priceMin,
      priceMax,
      selectedCategories,
      selectedBrands,
    ],
    () =>
      api.products.getAll({
        keyword: query.trim() || undefined,
        page,
        limit: 12,
        priceGte: Number(priceMin) > 0 ? Number(priceMin) : undefined,
        priceLte: priceMax.trim() === "" ? undefined : Number(priceMax),
        categoryIn:
          selectedCategories
            .map(
              (name) =>
                categories?.find(
                  (category) => category.name === name,
                )?._id,
            )
            .filter((id): id is string => Boolean(id))
            .join(",") || undefined,
        brand:
          selectedBrands.length > 0
            ? (brands?.find((brand) => brand.name === selectedBrands[0])
                ?.slug ?? undefined)
            : undefined,
      }),
  );

  const sorted = useMemo(() => {
    const products = productsData?.data ?? [];
    const list = [...products];
    if (sort === "Price: Low to High") {
      return list.sort((a, b) => (a.priceAfterDiscount ?? a.price) - (b.priceAfterDiscount ?? b.price));
    }
    if (sort === "Price: High to Low") {
      return list.sort((a, b) => (b.priceAfterDiscount ?? b.price) - (a.priceAfterDiscount ?? a.price));
    }
    return list;
  }, [productsData, sort]);

  const perPage = 12;
  const pageCount = Math.max(
    1,
    productsData?.metadata?.numberOfPages ?? Math.ceil(sorted.length / perPage),
  );
  const currentPage = Math.min(page, pageCount);
  const visibleResults = sorted.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  const toggleCategory = (value: string) => {
    setSelectedCategories((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
    setPage(1);
  };

  const toggleBrand = (value: string) => {
    setSelectedBrands((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
    setPage(1);
  };

  const hasActiveFilters =
    query.trim() !== "" ||
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    priceMin !== "0" ||
    priceMax.trim() !== "";

  const clearFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setSelectedBrands([]);
    setPriceMin("0");
    setPriceMax("");
    setPage(1);
  };

  return (
    <>
      <div className="w-full bg-white">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          <div className="flex flex-col gap-[16px] px-[16px] py-[24px]">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Search Results" },
              ]}
            />

            <div className="relative w-full">
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search for products..."
                aria-label="Search for products"
                className="w-full rounded-[12px] border border-[#e5e7eb] bg-white py-[15px] pl-[49px] pr-[17px] text-[18px] font-medium text-[#364153] outline-none placeholder:text-[rgba(54,65,83,0.5)]"
              />
              <span className="absolute left-[16px] top-[19px] h-[16px] w-[20px]">
                <Image
                  src="/catalog/icons/search.svg"
                  alt=""
                  width={20}
                  height={16}
                  unoptimized
                  className="h-[16px] w-[20px]"
                />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-white">
        <div className="mx-auto flex w-full max-w-[1536px] gap-[32px] px-4 py-10">
          <aside className="hidden w-[256px] shrink-0 lg:block">
            <div className="w-[256px] rounded-[16px] border border-[#f3f4f6] bg-white p-[25px]">
              <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col gap-[16px]">
                  <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                    Categories
                  </h3>
                  <div className="max-h-[208px] overflow-y-auto space-y-[28px]">
                    {categoriesLoading
                      ? (
                        <p className="text-[14px] font-medium text-[#6a7282]">
                          Loading...
                        </p>
                      )
                      : (categories ?? []).map((category) => (
                          <label
                            key={category._id}
                            className="flex items-center gap-[12px]"
                          >
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(category.name)}
                              onChange={() => toggleCategory(category.name)}
                              className="size-[16px] shrink-0 cursor-pointer appearance-none rounded-[2.5px] border border-[#767676] bg-white checked:border-[#16a34a] checked:bg-[#16a34a] checked:after:block checked:after:flex checked:after:items-center checked:after:justify-center checked:after:text-[10px] checked:after:content-['✓'] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#16a34a]"
                            />
                            <span className="text-[14px] font-medium leading-[20px] text-[#4a5565]">
                              {category.name}
                            </span>
                          </label>
                        ))}
                  </div>
                </div>

                <div className="flex flex-col gap-[16px]">
                  <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                    Price Range
                  </h3>
                  <div className="grid grid-cols-2 gap-[12px]">
                    <input
                      type="number"
                      value={priceMin}
                      onChange={(event) => {
                        setPriceMin(event.target.value);
                        setPage(1);
                      }}
                      placeholder="Min (EGP)"
                      aria-label="Minimum price"
                      className="h-[38px] rounded-[8px] border border-[#e5e7eb] bg-white px-[12px] text-[14px] font-medium text-[#364153] outline-none"
                    />
                    <input
                      type="number"
                      value={priceMax}
                      onChange={(event) => {
                        setPriceMax(event.target.value);
                        setPage(1);
                      }}
                      placeholder="Max (EGP)"
                      aria-label="Maximum price"
                      className="h-[38px] rounded-[8px] border border-[#e5e7eb] bg-white px-[12px] text-[14px] font-medium text-[#364153] outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["Under 500", "Under 1K", "Under 5K", "Under 10K"].map(
                      (label) => {
                        const value = label.startsWith("Under")
                          ? Number(label.replace("Under ", "").replace("K", "000"))
                          : 0;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => {
                              setPriceMax(String(value));
                              setPage(1);
                            }}
                            className="rounded-[8px] border border-[#e5e7eb] px-[12px] py-[7px] text-[12px] font-medium text-[#4a5565] transition-colors hover:border-[#16a34a] hover:text-[#16a34a]"
                          >
                            {label}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-[16px]">
                  <h3 className="text-[16px] font-bold leading-[24px] text-[#101828]">
                    Brands
                  </h3>
                  <div className="max-h-[208px] overflow-y-auto space-y-[28px]">
                    {brandsLoading
                      ? (
                        <p className="text-[14px] font-medium text-[#6a7282]">
                          Loading...
                        </p>
                      )
                      : (brands ?? []).map((brand) => (
                          <label
                            key={brand.name}
                            className="flex items-center gap-[12px]"
                          >
                            <input
                              type="checkbox"
                              checked={selectedBrands.includes(brand.name)}
                              onChange={() => toggleBrand(brand.name)}
                              className="size-[16px] shrink-0 cursor-pointer appearance-none rounded-[2.5px] border border-[#767676] bg-white checked:border-[#16a34a] checked:bg-[#16a34a] checked:after:block checked:after:flex checked:after:items-center checked:after:justify-center checked:after:text-[10px] checked:after:content-['✓'] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#16a34a]"
                            />
                            <span className="text-[14px] font-medium leading-[20px] text-[#4a5565]">
                              {brand.name}
                            </span>
                          </label>
                        ))}
                  </div>
                </div>
              </div>
            </div>
            </aside>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-[8px] border border-[#e5e7eb] bg-white px-[10px] py-[9px] lg:hidden"
                >
                  <Image
                    src="/catalog/icons/grid-inactive.svg"
                    alt=""
                    width={20}
                    height={16}
                    unoptimized
                    className="h-[16px] w-[20px]"
                  />
                  Filters
                </button>

                <div className="flex items-center">
                  <span className="text-[14px] font-medium leading-[20px] text-[#6a7282]">
                    Sort by:
                  </span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="ml-2 rounded-[8px] border border-[#e5e7eb] bg-white px-[17px] py-[9px] text-[14px] font-medium text-[#364153] outline-none"
                  >
                    {sortOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {productsLoading ? (
                <p className="mt-4 py-16 text-center text-[16px] font-medium text-[#6a7282]">
                  Loading products...
                </p>
              ) : productsError ? (
                <div className="mt-4 flex flex-col items-center gap-3 py-16">
                  <p className="text-[16px] font-medium text-[#dc2626]">
                    {productsError.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetchProducts()}
                    className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
                  >
                    Retry
                  </button>
                </div>
              ) : visibleResults.length === 0 ? (
                <div className="mt-4 flex flex-col items-center gap-3 py-16">
                  <p className="text-[16px] font-medium text-[#6a7282]">
                    No products found.
                  </p>
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="cursor-pointer rounded-[8px] border border-[#e5e7eb] bg-white px-6 py-2 text-[14px] font-medium text-[#364153] transition-colors hover:border-[#16a34a] hover:text-[#16a34a]"
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>
              ) : (
                <>)
                  <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {visibleResults.map((product) => (
                      <ProductCard
                        key={product._id}
                        image={product.imageCover}
                        category={product.category?.name ?? ""}
                        title={product.title}
                        rating={product.ratingsAverage}
                        reviews={product.ratingsQuantity}
                        price={product.priceAfterDiscount ?? product.price}
                        oldPrice={
                          product.priceAfterDiscount !== undefined
                            ? product.price
                            : undefined
                        }
                        href={buildProductUrl(product.slug ?? product._id, product._id)}
                        wishlisted={actions.isWishlisted(product._id)}
                        cartPending={actions.isCartPending(product._id)}
                        wishlistPending={actions.isWishlistPending(product._id)}
                        onAddToCart={() => void actions.addToCart(product._id, product.title, 1, product.quantity)}
                        onToggleWishlist={() => void actions.toggleWishlist(product._id, product.title)}
                      />
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-center gap-2 pt-[16px]">
                    <button
                      type="button"
                      aria-label="Previous page"
                      className="flex size-[40px] items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white"
                    >
                      <Image
                        src="/catalog/icons/chevron-left.svg"
                        alt=""
                        width={20}
                        height={16}
                        unoptimized
                        className="h-[16px] w-[20px]"
                      />
                    </button>
                    {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                      (pageNumber) => (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => setPage(pageNumber)}
                          className={`flex size-[40px] items-center justify-center rounded-[8px] border text-[14px] font-medium ${
                            pageNumber === currentPage
                              ? "border-[#16a34a] bg-[#16a34a] text-white"
                              : "border-[#e5e7eb] bg-white text-[#4a5565]"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      ),
                    )}
                    <button
                      type="button"
                      aria-label="Next page"
                      className="flex size-[40px] items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-white"
                    >
                      <Image
                        src="/catalog/icons/chevron-right.svg"
                        alt=""
                        width={20}
                        height={16}
                        unoptimized
                        className="h-[16px] w-[20px]"
                      />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

      <Features2 />
    </>
  );
}

export default function ProductsSearchPage() {
  return (
    <Suspense fallback={null}>
      <ProductsSearchResults />
    </Suspense>
  );
}
