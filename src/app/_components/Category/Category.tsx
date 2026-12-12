import Image from "next/image";
import Link from "next/link";

type CategoryProps = {
  title: string;
  image: string;
  href: string;
};

export default function Category({ title, image, href }: CategoryProps) {
  return (
    <Link
      href={href}
      className="flex h-[148px] flex-col items-center gap-[12px] overflow-clip rounded-[8px] bg-white p-[16px] shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]"
    >
      <span className="relative block size-[80px] shrink-0 overflow-hidden rounded-full bg-[#dcfce7]">
        <Image
          src={image}
          alt={title}
          fill
          sizes="80px"
          className="object-cover"
        />
      </span>

      <h3 className="w-full font-[family-name:var(--font-exo)] text-[16px] font-medium leading-[24px] whitespace-nowrap text-center text-[#364153]">
        {title}
      </h3>
    </Link>
  );
}
