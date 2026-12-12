import Image from "next/image";
import Link from "next/link";

type Offer = {
  id: string;
  badge: {
    emoji: string;
    label: string;
  };
  title: string;
  description: string;
  discount: string;
  cta: {
    label: string;
    href: string;
    arrow: string;
    textClassName: string;
    hoverClassName: string;
  };
  gradientClassName: string;
};

const offers: Offer[] = [
  {
    id: "organic-fruits",
    badge: { emoji: "🔥", label: "Deal of the Day" },
    title: "Fresh Organic Fruits",
    description: "Get up to 40% off on selected organic fruits",
    discount: "40% OFF",
    cta: {
      label: "Shop Now",
      href: "/products",
      arrow: "/offers/arrow-green.svg",
      textClassName: "text-[#009966]",
      hoverClassName: "hover:bg-[#f0fdf4]",
    },
    gradientClassName:
      "bg-[linear-gradient(157.49261189905872deg,#00bc7d_0%,#007a55_100%)]",
  },
  {
    id: "exotic-vegetables",
    badge: { emoji: "✨", label: "New Arrivals" },
    title: "Exotic Vegetables",
    description: "Discover our latest collection of premium vegetables",
    discount: "25% OFF",
    cta: {
      label: "Explore Now",
      href: "/products",
      arrow: "/offers/arrow-orange.svg",
      textClassName: "text-[#ff6900]",
      hoverClassName: "hover:bg-[#fff7ed]",
    },
    gradientClassName:
      "bg-[linear-gradient(157.49261189905872deg,#ff8904_0%,#ff2056_100%)]",
  },
];

export default function Offers() {
  return (
    <section aria-label="Special offers" className="w-full py-10">
      <div className="mx-auto w-full max-w-[1472px] px-4 sm:px-6 lg:px-8 2xl:px-0">
        <div className="grid grid-cols-1 gap-[24px] lg:grid-cols-2">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className={`relative flex min-w-0 flex-col overflow-clip rounded-[16px] p-[32px] ${offer.gradientClassName}`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[80px] -right-[80px] size-[160px] rounded-full bg-white/10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[64px] -left-[64px] size-[128px] rounded-full bg-white/10"
              />

              <div className="relative flex flex-col items-start">
                <div className="inline-flex items-center gap-[8px] rounded-full bg-white/20 px-[12px] py-[4px]">
                  <span
                    aria-hidden="true"
                    className="text-[14px] font-medium leading-[20px] text-white"
                  >
                    {offer.badge.emoji}
                  </span>
                  <span className="font-[family-name:var(--font-exo)] text-[14px] font-medium leading-[20px] whitespace-nowrap text-white">
                    {offer.badge.label}
                  </span>
                </div>

                <h2 className="mt-[16px] font-[family-name:var(--font-exo)] text-[30px] font-bold leading-[36px] text-white">
                  {offer.title}
                </h2>

                <p className="mt-[8px] font-[family-name:var(--font-exo)] text-[16px] font-medium leading-[24px] text-white/80">
                  {offer.description}
                </p>

                <div className="mt-[16px] flex flex-wrap items-center gap-x-[16px] gap-y-[8px]">
                  <p className="font-[family-name:var(--font-exo)] text-[30px] font-bold leading-[36px] whitespace-nowrap text-white">
                    {offer.discount}
                  </p>
                  <p className="font-[family-name:var(--font-exo)] text-[14px] leading-[20px] whitespace-nowrap text-white/70">
                    Limited time offer
                  </p>
                </div>

                <Link
                  href={offer.cta.href}
                  className={`mt-[24px] inline-flex cursor-pointer items-center gap-[8px] rounded-full bg-white px-[24px] py-[12px] transition-colors duration-200 ease-[ease] ${offer.cta.hoverClassName}`}
                >
                  <span
                    className={`font-[family-name:var(--font-exo)] text-[16px] font-semibold leading-[24px] whitespace-nowrap ${offer.cta.textClassName}`}
                  >
                    {offer.cta.label}
                  </span>
                  <Image
                    src={offer.cta.arrow}
                    alt=""
                    width={20}
                    height={16}
                    unoptimized
                    className="block"
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
