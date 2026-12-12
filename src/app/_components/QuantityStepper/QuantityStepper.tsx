"use client";

import { Minus, Plus } from "lucide-react";

export type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
};

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  className = "",
}: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex h-9 items-center rounded-[8px] border border-[#e5e7eb] bg-white p-0.5 font-[family-name:var(--font-exo)] ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="flex size-8 cursor-pointer items-center justify-center rounded-[6px] text-[#364153] transition-colors duration-200 enabled:hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#16a34a]"
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className="w-8 text-center text-[14px] font-medium leading-5 text-[#364153]"
      >
        {value}
      </span>

      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="flex size-8 cursor-pointer items-center justify-center rounded-[6px] bg-[#16a34a] text-white transition-colors duration-200 hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
