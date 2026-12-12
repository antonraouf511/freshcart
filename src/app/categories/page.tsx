import CatalogHero from "../_components/CatalogHero/CatalogHero";
import CategoryCard from "../_components/CategoryCard/CategoryCard";
import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import type { ApiCategory, ApiPaginatedResponse } from "../../lib/api/types";

export default async function CategoriesPage() {
  const categoriesResponse = await api.categories.getAll();
  const categories: ApiCategory[] = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : (categoriesResponse as ApiPaginatedResponse<ApiCategory>)?.data ?? [];

  return (
    <>
      <CatalogHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]}
        icon="/catalog/icons/categories-hero.svg"
        title="All Categories"
        subtitle="Browse our wide range of product categories"
        variant="green"
      />

      <section className="w-full bg-white font-[family-name:var(--font-exo)] py-10">
        <div className="mx-auto w-full max-w-[1536px] px-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
            {(categories ?? []).map((category) => (
              <CategoryCard
                key={category._id}
                title={category.name}
                image={category.image ?? ""}
                href={`/products?category=${category._id}`}
              />
            ))}
          </div>
        </div>
      </section>

      <Features2 />
    </>
  );
}
