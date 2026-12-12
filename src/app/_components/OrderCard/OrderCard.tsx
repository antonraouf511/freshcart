"use client";

import Image from "next/image";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Eye,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Truck,
} from "lucide-react";

import StatusBadge from "../StatusBadge/StatusBadge";

export type OrderStatus = "processing" | "on-the-way" | "delivered";

export type OrderLine = {
  image: string;
  title: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  status: OrderStatus;
  date: string;
  city: string;
  total: number;
  items: OrderLine[];
  address: {
    city: string;
    details: string;
    phone: string;
  };
};

export type OrderCardProps = {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
};

const statusMeta = {
  processing: {
    label: "Processing",
    tone: "warning" as const,
    icon: Clock,
  },
  "on-the-way": {
    label: "On the way",
    tone: "info" as const,
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    tone: "success" as const,
    icon: Check,
  },
};

const eyeStyles: Record<OrderStatus, string> = {
  processing: "bg-[#f3f4f6] text-[#101828] hover:bg-[#e5e7eb]",
  "on-the-way": "bg-[#f3e8ff] text-[#a855f7] hover:bg-[#e9d5ff]",
  delivered: "bg-[#dcfce7] text-[#16a34a] hover:bg-[#bbf7d0]",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export default function OrderCard({
  order,
  expanded,
  onToggle,
}: OrderCardProps) {
  const meta = statusMeta[order.status];
  const StatusIcon = meta.icon;
  const itemCount = order.items.length;

  return (
    <article
      className={`overflow-hidden rounded-[16px] border bg-white font-[family-name:var(--font-exo)] shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] transition-colors ${
        expanded ? "border-[#86efac]" : "border-[#e5e7eb]"
      }`}
    >
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-4">
          <div className="relative size-[64px] shrink-0 overflow-visible rounded-[12px] bg-[#f9fafb] sm:size-[72px]">
            <span className="relative block size-full overflow-hidden rounded-[12px]">
              <Image
                src={order.items[0].image}
                alt=""
                fill
                sizes="72px"
                className="object-contain p-1.5"
              />
            </span>

            <span
              className="absolute -left-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-[#101828] text-white ring-2 ring-white"
              aria-hidden="true"
            >
              <StatusIcon className="size-3" />
            </span>
          </div>

          <div className="min-w-0">
            <StatusBadge tone={meta.tone}>
              <span
                className="mr-1.5 inline-block size-1.5 rounded-full bg-current"
                aria-hidden="true"
              />
              {meta.label}
            </StatusBadge>

            <h2 className="mt-1.5 text-[16px] font-bold leading-6 text-[#101828]">
              # {order.id}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium leading-4 text-[#6a7282]">
              <span className="flex items-center gap-1">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                {order.date}
              </span>
              <span aria-hidden="true" className="hidden text-[#d1d5dc] sm:inline">
                •
              </span>
              <span className="flex items-center gap-1">
                <Package className="size-3.5" aria-hidden="true" />
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
              <span aria-hidden="true" className="hidden text-[#d1d5dc] sm:inline">
                •
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {order.city}
              </span>
            </div>

            <p className="mt-2 text-[18px] font-bold leading-6 text-[#101828]">
              {formatPrice(order.total)}{" "}
              <span className="ml-1 text-[11px] font-medium text-[#6a7282]">
                EGP
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end justify-between gap-4 self-stretch">
          <button
            type="button"
            onClick={onToggle}
            aria-label={`${expanded ? "Hide" : "Show"} details for order ${order.id}`}
            aria-expanded={expanded}
            className={`flex size-9 cursor-pointer items-center justify-center rounded-[8px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] ${eyeStyles[order.status]}`}
          >
            <Eye className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] ${
              expanded
                ? "bg-[#16a34a] text-white hover:bg-[#15803d]"
                : "bg-[#f3f4f6] text-[#364153] hover:bg-[#e5e7eb]"
            }`}
          >
            Details
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="flex flex-col gap-5 border-t border-[#e5e7eb] p-4 sm:p-5">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-[2px] bg-[#16a34a]"
                aria-hidden="true"
              />
              <h3 className="text-[13px] font-semibold leading-5 text-[#364153]">
                Order Items
              </h3>
            </div>

            <ul className="mt-3 flex flex-col gap-2">
              {order.items.map((item, index) => (
                <li
                  key={`${item.title}-${index}`}
                  className="flex items-center gap-3 rounded-[10px] bg-[#f9fafb] p-2.5"
                >
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-[8px] bg-white">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-contain p-1"
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[13px] font-semibold leading-5 text-[#364153]">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-medium leading-4 text-[#6a7282]">
                      {item.quantity} × {formatPrice(item.price)} EGP
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[13px] font-bold leading-5 text-[#101828]">
                      {formatPrice(item.price * item.quantity)}{" "}
                    </p>
                    <p className="text-[10px] font-medium leading-3 text-[#99a1af]">
                      EGP
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-[#2b7fff] text-white">
                  <MapPin className="size-3" aria-hidden="true" />
                </span>
                <h3 className="text-[13px] font-semibold leading-5 text-[#2b7fff]">
                  Delivery Address
                </h3>
              </div>

              <p className="mt-2 text-[14px] font-semibold leading-5 text-[#364153]">
                {order.address.city}
              </p>
              <p className="text-[12px] font-medium leading-4 text-[#6a7282]">
                {order.address.details}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium leading-4 text-[#6a7282]">
                <Phone className="size-3.5" aria-hidden="true" />
                {order.address.phone}
              </p>
            </div>

            <div className="rounded-[10px] bg-[#fef3c7] p-4">
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-[4px] bg-[#f59e0b] text-white">
                  <ShoppingBag className="size-3" aria-hidden="true" />
                </span>
                <h3 className="text-[13px] font-semibold leading-5 text-[#b45309]">
                  Order Summary
                </h3>
              </div>

              <dl className="mt-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[12px] font-medium leading-4 text-[#92400e]">
                    Subtotal
                  </dt>
                  <dd className="text-[12px] font-semibold leading-4 text-[#101828]">
                    {formatPrice(order.total)} EGP
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[12px] font-medium leading-4 text-[#92400e]">
                    Shipping
                  </dt>
                  <dd className="text-[12px] font-semibold leading-4 text-[#101828]">
                    Free
                  </dd>
                </div>

                <div className="mt-1 flex items-center justify-between gap-3 border-t border-[#fde68a] pt-2">
                  <dt className="text-[13px] font-bold leading-5 text-[#101828]">
                    Total
                  </dt>
                  <dd className="text-[13px] font-bold leading-5 text-[#101828]">
                    {formatPrice(order.total)} EGP
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}
