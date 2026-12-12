import type { ReactNode } from "react";

import Breadcrumbs, {
  type BreadcrumbItem,
} from "../Breadcrumbs/Breadcrumbs";

export type PageHeroVariant = "plain" | "white" | "green" | "purple";

export type PageHeroProps = {
  breadcrumbs: BreadcrumbItem[];
  icon: ReactNode;
  title: string;
  subtitle?: ReactNode;
  variant?: PageHeroVariant;
  action?: ReactNode;
  /** Overrides the icon container colours (e.g. the rose wishlist icon). */
  iconClassName?: string;
  className?: string;
};

const variants = {
  plain: {
    section: "bg-[#f9fafb] pt-6 pb-6",
    icon: "bg-[#16a34a] text-white shadow-[0_4px_10px_-2px_rgba(22,163,74,0.35)]",
    title: "text-[#101828]",
    subtitle: "text-[#4a5565]",
    tone: "default" as const,
  },
  white: {
    section: "bg-white pt-6 pb-6",
    icon: "bg-[#16a34a] text-white shadow-[0_4px_10px_-2px_rgba(22,163,74,0.35)]",
    title: "text-[#101828]",
    subtitle: "text-[#4a5565]",
    tone: "default" as const,
  },
  green: {
    section:
      "bg-[linear-gradient(120deg,#15803d_0%,#16a34a_55%,#00bc7d_100%)] py-8 sm:py-10",
    icon: "bg-white/20 text-white",
    title: "text-white",
    subtitle: "text-white/85",
    tone: "light" as const,
  },
  purple: {
    section:
      "bg-[linear-gradient(120deg,#6d28d9_0%,#8b5cf6_55%,#a855f7_100%)] py-8 sm:py-10",
    icon: "bg-white/20 text-white",
    title: "text-white",
    subtitle: "text-white/85",
    tone: "light" as const,
  },
} satisfies Record<
  PageHeroVariant,
  {
    section: string;
    icon: string;
    title: string;
    subtitle: string;
    tone: "default" | "light";
  }
>;

export default function PageHero({
  breadcrumbs,
  icon,
  title,
  subtitle,
  variant = "plain",
  action,
  iconClassName,
  className = "",
}: PageHeroProps) {
  const styles = variants[variant];

  return (
    <section
      className={`w-full font-[family-name:var(--font-exo)] ${styles.section} ${className}`}
    >
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <Breadcrumbs items={breadcrumbs} tone={styles.tone} />

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-[12px] ${iconClassName ?? styles.icon}`}
            >
              {icon}
            </span>

            <h1
              className={`text-[26px] font-bold leading-8 sm:text-[30px] sm:leading-9 ${styles.title}`}
            >
              {title}
            </h1>
          </div>

          {action ? <div className="shrink-0">{action}</div> : null}
        </div>

        {subtitle ? (
          <div
            className={`mt-2 text-[15px] font-medium leading-6 sm:text-[16px] ${styles.subtitle}`}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </section>
  );
}
