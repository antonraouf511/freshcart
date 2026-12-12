import Image from "next/image";
import Link from "next/link";

type BreadcrumbItem = {
  label: string;
  href?: string;
  icon?: string;
};

export interface ProductPathProps {
  category?: string;
  categoryHref?: string;
  subcategory?: string;
  subcategoryHref?: string;
  product?: string;
}

export default function ProductPath({
  category = "Women's Fashion",
  categoryHref = "/categories/6439d58a0049ad0b52b9003f",
  subcategory = "Women's Clothing",
  subcategoryHref = "/categories/6439d58a0049ad0b52b9003f/6407f1bcb575d3b90bf95797",
  product = "Woman Shawl",
}: ProductPathProps) {
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "Home", href: "/", icon: "/product-path/icons/home.svg" },
    { label: category, href: categoryHref },
    { label: subcategory, href: subcategoryHref },
    { label: product },
  ];

  const itemText =
    "text-[14px] font-medium leading-5 whitespace-nowrap";

  return (
    <nav
      aria-label="Breadcrumb"
      className="w-full font-(family-name:--font-exo) mt-[15.5px] mb-[40.5px]"
    >
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <ol className="flex flex-wrap content-center items-center gap-x-1 gap-y-0">
          {breadcrumbItems.map((item, index) => {
            const isCurrent = index === breadcrumbItems.length - 1;

            return (
              <li key={item.label} className="flex items-center">
                {item.href ? (
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1.5 text-[#6a7282] ${itemText}`}
                  >
                    {item.icon && (
                      <Image
                        src={item.icon}
                        alt=""
                        width={15}
                        height={12}
                        unoptimized
                        className="block h-3 w-[15px] shrink-0"
                      />
                    )}
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current="page"
                    className={`block max-w-[320px] overflow-clip text-[#101828] ${itemText}`}
                  >
                    {item.label}
                  </span>
                )}

                {!isCurrent && (
                  <span className="flex h-3 w-[31px] shrink-0 items-center px-2">
                    <Image
                      src="/product-path/icons/chevron-right.svg"
                      alt=""
                      width={15}
                      height={12}
                      unoptimized
                      className="block h-3 w-[15px]"
                    />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}