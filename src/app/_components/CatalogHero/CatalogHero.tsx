import Image from "next/image";

import Breadcrumbs, {
  type BreadcrumbItem,
} from "../Breadcrumbs/Breadcrumbs";

export type CatalogHeroVariant = "green" | "purple";

export interface CatalogHeroProps {
  breadcrumbs: BreadcrumbItem[];
  /** Original Figma hero icon (white), served from /public. */
  icon: string;
  title: string;
  subtitle?: string;
  variant?: CatalogHeroVariant;
  /** `compact` keeps the 56px top/bottom padding used by the product listing hero. */
  padding?: "compact" | "default";
  className?: string;
}

const gradients = {
  green: "bg-[linear-gradient(173.35deg,#16a34a_0%,#22c55e_50%,#4ade80_100%)]",
  purple:
    "bg-[linear-gradient(172.87deg,#7f22fe_0%,#8e51ff_50%,#c27aff_100%)]",
};

export default function CatalogHero({
  breadcrumbs,
  icon,
  title,
  subtitle,
  variant = "green",
  padding = "default",
  className = "",
}: CatalogHeroProps) {
  return (
    <section
      className={`w-full font-[family-name:var(--font-exo)] ${gradients[variant]} ${
        padding === "compact" ? "py-[40px] sm:py-[56px]" : "py-[48px] sm:py-[64px]"
      } ${className}`}
    >
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <Breadcrumbs items={breadcrumbs} tone="light" />

        <div className="mt-[24px] flex items-center gap-[20px]">
          <span className="relative flex size-[64px] shrink-0 items-center justify-center rounded-[16px] bg-white/20 backdrop-blur-[4px]">
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 size-[64px] -translate-y-1/2 rounded-[16px] shadow-[0px_0px_0px_1px_rgba(255,255,255,0.3),0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]"
            />
            <Image
              src={icon}
              alt=""
              width={37.5}
              height={30.5772}
              unoptimized
              className="relative h-[30px] w-[37.5px]"
            />
          </span>

          <div className="flex min-w-0 flex-col items-start">
            <h1 className="text-[30px] leading-[36px] font-bold tracking-[-0.9px] whitespace-nowrap text-white sm:text-[36px] sm:leading-[40px]">
              {title}
            </h1>

            {subtitle ? (
              <p className="mt-[4px] text-[16px] leading-[24px] font-medium text-white/80">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
