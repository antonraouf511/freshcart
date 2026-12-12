import CatalogHero from "../_components/CatalogHero/CatalogHero";
import BrandCard from "../_components/BrandCard/BrandCard";
import Features2 from "../_components/Features2/Features2";
import { api } from "../../lib/api/services";
import type { ApiBrand, ApiPaginatedResponse } from "../../lib/api/types";

export default async function BrandsPage() {
  const brandsResponse = await api.brands.getAll();
  const brands: ApiBrand[] = Array.isArray(brandsResponse)
    ? brandsResponse
    : (brandsResponse as ApiPaginatedResponse<ApiBrand>)?.data ?? [];

  return (
    <>
      <CatalogHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Brands" }]}
        icon="/catalog/icons/brands-hero.svg"
        title="Top Brands"
        subtitle="Shop from your favorite brands"
        variant="purple"
      />

      <section className="w-full bg-white font-[family-name:var(--font-exo)] py-10">
        <div className="mx-auto grid w-full max-w-[1536px] grid-cols-2 gap-4 px-4 sm:gap-5 lg:grid-cols-6">
          {(brands ?? []).map((brand) => (
            <BrandCard
              key={brand._id}
              name={brand.name}
              image={brand.image ?? ""}
              href="/products"
            />
          ))}
        </div>
      </section>

      <Features2 />
    </>
  );
}
