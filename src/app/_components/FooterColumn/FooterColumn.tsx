import Link from "next/link";

import { cn } from "@/lib/utils";

export type FooterLink = {
  label: string;
  href: string;
};

export type FooterColumnProps = {
  /** Column heading rendered in white semibold text. */
  title: string;
  /** Links listed under the heading. */
  links: FooterLink[];
  /** Optional classes merged onto the column wrapper. */
  className?: string;
};

export default function FooterColumn({
  title,
  links,
  className,
}: FooterColumnProps) {
  return (
    <nav
      aria-label={title}
      className={cn(
        "flex flex-col gap-[20px] font-[family-name:var(--font-exo)]",
        className,
      )}
    >
      <h3 className="text-[18px] font-semibold leading-[28px] text-white">
        {title}
      </h3>

      <ul className="flex flex-col gap-[12px]">
        {links.map((link) => (
          <li
            key={link.label}
            className="pt-[3px] pb-px text-[14px] leading-[20px]"
          >
            <Link
              href={link.href}
              className="block w-full text-[14px] font-medium leading-[20px] text-[#99a1af] transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
