import Image from "next/image";

import { cn } from "@/lib/utils";

export type FeatureItemProps = {
  /** Path to the feature icon inside /public. */
  icon: string;
  /** Short benefit title, rendered in semibold. */
  title: string;
  /** Supporting line rendered under the title. */
  description: string;
  /** Optional classes merged onto the item wrapper. */
  className?: string;
};

export default function FeatureItem({
  icon,
  title,
  description,
  className,
}: FeatureItemProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-[12px] self-stretch",
        className,
      )}
    >
      <span className="flex size-[48px] shrink-0 items-center justify-center rounded-[12px] bg-[#dcfce7]">
        <Image
          src={icon}
          alt=""
          width={23}
          height={18}
          unoptimized
          className="block h-[18px] w-[22.5px]"
        />
      </span>

      <div className="flex min-w-0 flex-col items-start">
        <h3 className="font-[family-name:var(--font-exo)] text-[14px] font-semibold leading-[20px] whitespace-nowrap text-[#101828]">
          {title}
        </h3>
        <p className="font-[family-name:var(--font-exo)] text-[12px] font-medium leading-[16px] text-[#6a7282]">
          {description}
        </p>
      </div>
    </div>
  );
}
