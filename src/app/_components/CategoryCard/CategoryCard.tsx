import Image from "next/image";
import Link from "next/link";

export interface CategoryCardProps {
  title: string;
  image: string;
  href: string;
}

export default function CategoryCard({
  title,
  image,
  href,
}: CategoryCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col items-center overflow-hidden rounded-[16px] border border-[#f3f4f6] bg-white p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] transition-[border-color,box-shadow] duration-300 hover:border-[#bbf7d0] hover:shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] lg:p-6"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[#f9fafb]">
        <Image
          src={image}
          alt={title}
          fill
          sizes="231px"
          className="object-cover"
          unoptimized
        />
      </div>

      <h3 className="mt-4 text-center text-[16px] font-bold leading-[24px] text-[#101828] transition-colors duration-300 group-hover:text-[#16a34a]">
          {title}
      </h3>

      <span className="mt-2 flex items-center gap-[4px] text-[12px] font-medium leading-[16px] text-[#16a34a]">
          View Subcategories
          <Image
            src="/catalog/icons/arrow-right.svg"
            alt=""
            width={12.5}
            height={10}
            unoptimized
            className="h-[10px] w-[12.5px]"
          />
      </span>
    </Link>
  );
}
