import Categories from "./_components/Categories/Categories";
import Features from "./_components/Features/Features";
import Slider from "./_components/Slider/Slider";
import Offers from "./_components/Offers/Offers";
import Products from "./_components/Products/Products";
import Subscribe from "./_components/Subscribe/Subscribe";
import Features2 from "./_components/Features2/Features2";
import { api } from "@/lib/api/services";
import type { ApiCategory, ApiPaginatedResponse } from "@/lib/api/types";

export default async function Home() {
  const categoriesResponse = await api.categories.getAll();
  const categories: ApiCategory[] = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : (categoriesResponse as ApiPaginatedResponse<ApiCategory>)?.data ?? [];

  return (
    <>
      <Slider />
      <Features />
      <Categories categories={categories} />
      <Offers />
      <Products />
      <Subscribe />
      <Features2 />
    </>
  );
}