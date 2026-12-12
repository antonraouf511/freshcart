import type { ReactNode } from "react";

export type StatusBadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export type StatusBadgeProps = {
  children: ReactNode;
  tone?: StatusBadgeTone;
  /** Solid badges are used for stock labels; soft badges for order states. */
  variant?: "soft" | "solid";
  className?: string;
};

const softTones: Record<StatusBadgeTone, string> = {
  success: "bg-[#dcfce7] text-[#15803d]",
  warning: "bg-[#fef3c7] text-[#b45309]",
  danger: "bg-[#fef2f2] text-[#dc2626]",
  info: "bg-[#cffafe] text-[#0e7490]",
  neutral: "bg-[#f3f4f6] text-[#4a5565]",
};

const solidTones: Record<StatusBadgeTone, string> = {
  success: "bg-[#16a34a] text-white",
  warning: "bg-[#f97316] text-white",
  danger: "bg-[#ef4444] text-white",
  info: "bg-[#2b7fff] text-white",
  neutral: "bg-[#6a7282] text-white",
};

export default function StatusBadge({
  children,
  tone = "success",
  variant = "soft",
  className = "",
}: StatusBadgeProps) {
  const palette = variant === "solid" ? solidTones : softTones;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-[family-name:var(--font-exo)] text-[12px] font-medium leading-4 whitespace-nowrap ${palette[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
