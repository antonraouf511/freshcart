import Image from "next/image";
import Link from "next/link";
import Category from "../Category/Category";
import type { ApiCategory } from "@/lib/api/types";

interface CategoryDisplay {
  title: string;
  image: string;
  href: string;
}

function toCategoryDisplay(category: ApiCategory): CategoryDisplay {
  return {
    title: category.name,
    image: category.image ?? "",
    href: `/products?category=${category._id}`,
  };
}

interface CategoriesProps {
  categories: ApiCategory[];
}

export default function Categories({ categories }: CategoriesProps) {
  const displayCategories = categories.map(toCategoryDisplay);
  return (
    <section className="w-full py-10">
      <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-[32px] px-[16px]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col py-8">
            <div className="flex items-center gap-[12px]">
              <span className="h-[32px] w-[6px] shrink-0 rounded-full bg-linear-to-b from-[#00bc7d] to-[#007a55]" />

              <h2 className="font-[family-name:var(--font-exo)] text-[24px] font-bold leading-[32px] whitespace-nowrap text-[#1e2939] sm:text-[30px] sm:leading-[36px]">
                Shop By <span className="text-[#009966]">Category</span>
              </h2>
            </div>
          </div>

          <Link
            href="/categories"
            className="flex shrink-0 items-center self-end font-(family-name:--font-exo) text-[16px] font-medium leading-6 whitespace-nowrap text-[#16a34a] transition-colors duration-300 hover:text-[#15803d]"
          >
            View All Categories
            <Image
              src="/categories/arrow-right.svg"
              alt=""
              width={20}
              height={16}
              unoptimized
              className="ml-2"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-[16px] sm:grid-cols-3 lg:grid-cols-6">
          {displayCategories.map(({ title, image, href }) => (
            <Category key={href} title={title} image={image} href={href} />
          ))}
        </div>
      </div>
    </section>
  );
}
