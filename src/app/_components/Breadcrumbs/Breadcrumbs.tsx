import Link from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  /** `light` is used on gradient page heroes. */
  tone?: "default" | "light";
  className?: string;
};

const linkTone = {
  default:
    "text-[#6a7282] hover:text-[#16a34a] focus-visible:outline-[#16a34a]",
  light: "text-white/70 hover:text-white focus-visible:outline-white",
} as const;

const currentTone = {
  default: "text-[#101828]",
  light: "text-white",
} as const;

const separatorTone = {
  default: "text-[#99a1af]",
  light: "text-white/40",
} as const;

export default function Breadcrumbs({
  items,
  tone = "default",
  className = "",
}: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`font-[family-name:var(--font-exo)] ${className}`}
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {item.href && !isCurrent ? (
                <Link
                  href={item.href}
                  className={`rounded-sm text-[14px] font-medium leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${linkTone[tone]}`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "page" : undefined}
                  className={`text-[14px] font-medium leading-5 ${currentTone[tone]}`}
                >
                  {item.label}
                </span>
              )}

              {!isCurrent ? (
                <span
                  aria-hidden="true"
                  className={`text-[14px] leading-5 ${separatorTone[tone]}`}
                >
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
