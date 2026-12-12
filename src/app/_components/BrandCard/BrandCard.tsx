import Image from "next/image";
import Link from "next/link";

export interface BrandCardProps {
  name: string;
  image: string;
  href: string;
}

export default function BrandCard({
  name,
  image,
  href,
}: BrandCardProps) {
  return (
    <Link
      href={href}
      className="group relative block h-[225px] overflow-hidden rounded-[16px] border border-[#f3f4f6] bg-white shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] transition-[border-color,box-shadow] duration-300 hover:border-[#bbf7d0] hover:shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] lg:h-[202.67px] 2xl:h-[288px]"
    >
      <div className="absolute left-[16px] top-[16px] right-[16px] aspect-square overflow-hidden rounded-[12px] bg-[#f9fafb] lg:left-[20px] lg:right-[20px] lg:top-[20px]">
        <div className="absolute inset-4 flex items-center justify-center">
          <Image
            src={image}
            alt={name}
            fill
            sizes="192px"
            className="object-contain"
            unoptimized
          />
        </div>
      </div>

      <h3 className="absolute left-[17px] right-[17px] top-[165px] text-center text-[14px] font-semibold leading-[20px] text-[#101828] lg:left-[21px] lg:right-[21px] lg:top-[138.67px] 2xl:top-[225px]">
        {name}
      </h3>

      <span className="absolute left-[17px] right-[17px] top-[191px] flex justify-center text-[12px] font-medium leading-[16px] text-[#7F22FE] lg:left-[21px] lg:right-[21px] lg:top-[164.67px] 2xl:top-[251px]">
        View Products
        <Image
          src="/catalog/icons/brand-arrow-right.svg"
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
