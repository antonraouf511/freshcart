import Link from "next/link";

import CatalogHero from "../_components/CatalogHero/CatalogHero";
import Features2 from "../_components/Features2/Features2";
import ProductsGrid from "../_components/ProductsGrid/ProductsGrid";
import { api } from "@/lib/api/services";
import type { ApiPaginatedResponse, ApiProduct } from "@/lib/api/types";

const PAGE_SIZE = 24;

function productsHref(page: number, category: string) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

const pagerLinkClassName =
  "rounded-[8px] border border-[#e5e7eb] px-4 py-2 text-[14px] font-semibold text-[#364153] transition-colors duration-200 hover:bg-[#f9fafb]";
const pagerDisabledClassName =
  "cursor-not-allowed rounded-[8px] border border-[#e5e7eb] px-4 py-2 text-[14px] font-semibold text-[#99a1af]";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : "";
  const requestedPage = Number(typeof query.page === "string" ? query.page : 1);
  const page =
    Number.isInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;

  let response: ApiPaginatedResponse<ApiProduct> | null = null;
  let errorMessage = "";
  try {
    response = await api.products.getAll({
      page,
      limit: PAGE_SIZE,
      categoryIn: category || undefined,
    });
  } catch {
    errorMessage = "Unable to load products. Please try again.";
  }

  const products = response?.data ?? [];
  const currentPage = response?.metadata?.currentPage ?? page;
  const totalPages = Math.max(1, response?.metadata?.numberOfPages ?? 1);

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
              Showing {products.length} products
              {totalPages > 1 && ` · Page ${currentPage} of ${totalPages}`}
            </p>
          </div>

          {errorMessage ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#dc2626]">
                {errorMessage}
              </p>
              <Link
                href={productsHref(page, category)}
                className="rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
              >
                Retry
              </Link>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#6a7282]">
                No products found.
              </p>
              {page > 1 && (
                <Link
                  href={productsHref(1, category)}
                  className={pagerLinkClassName}
                >
                  Back to first page
                </Link>
              )}
            </div>
          ) : (
            <ProductsGrid products={products} />
          )}

          {!errorMessage && products.length > 0 && totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-4"
            >
              {currentPage > 1 ? (
                <Link
                  href={productsHref(currentPage - 1, category)}
                  rel="prev"
                  className={pagerLinkClassName}
                >
                  Previous
                </Link>
              ) : (
                <span aria-disabled="true" className={pagerDisabledClassName}>
                  Previous
                </span>
              )}
              <span
                aria-current="page"
                className="text-[14px] font-medium text-[#364153]"
              >
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages ? (
                <Link
                  href={productsHref(currentPage + 1, category)}
                  rel="next"
                  className={pagerLinkClassName}
                >
                  Next
                </Link>
              ) : (
                <span aria-disabled="true" className={pagerDisabledClassName}>
                  Next
                </span>
              )}
            </nav>
          )}
        </div>
      </section>

      <Features2 />
    </>
  );
}
