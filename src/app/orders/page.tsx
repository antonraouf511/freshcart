"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";

import OrderCard, { type Order } from "../_components/OrderCard/OrderCard";
import PageHero from "../_components/PageHero/PageHero";
import Features2 from "../_components/Features2/Features2";
import { reportConfirmedPayment } from "@/lib/checkout-notifications";
import { api } from "@/lib/api/services";
import type { ApiOrder, ApiUserProfile } from "@/lib/api/types";
import { getApiErrorMessage } from "@/lib/api/client";

function mapApiOrder(apiOrder: ApiOrder): Order {
  return {
    id: apiOrder._id,
    status: apiOrder.isDelivered ? "delivered" : apiOrder.isPaid ? "on-the-way" : "processing",
    date: new Date(apiOrder.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    city: apiOrder.shippingAddress.city,
    total: apiOrder.totalOrderPrice,
    items: apiOrder.cartItems.map((item) => ({
      image: item.product.imageCover,
      title: item.product.title,
      quantity: item.count ?? item.quantity ?? 1,
      price: item.price,
    })),
    address: {
      city: apiOrder.shippingAddress.city,
      details: apiOrder.shippingAddress.details,
      phone: apiOrder.shippingAddress.phone,
    },
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Fetch the current user's profile first, then only that user's orders.
  // GET /orders/ returns every user's orders (it is public in this backend),
  // so it must never be used on this page.
  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const user: ApiUserProfile = await api.auth.getMe();
        const response = await api.orders.getUserOrders(user._id);

        if (!active) return;

        reportConfirmedPayment(user._id, response);
        const mappedOrders = response.map(mapApiOrder);
        setOrders(mappedOrders);
        if (mappedOrders.length > 0) {
          setExpandedId(mappedOrders[0].id);
        }
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadOrders();

    return () => {
      active = false;
    };
  }, []);

  const retryFetch = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const user: ApiUserProfile = await api.auth.getMe();
      const response = await api.orders.getUserOrders(user._id);
      reportConfirmedPayment(user._id, response);
      const mappedOrders = response.map(mapApiOrder);
      setOrders(mappedOrders);
      if (mappedOrders.length > 0) {
        setExpandedId(mappedOrders[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageHero
        variant="white"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Orders" }]}
        icon={<Package className="size-5" aria-hidden="true" />}
        title="My Orders"
        subtitle="Track and manage your orders"
        action={
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6a7282] transition-colors hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Continue Shopping
          </Link>
        }
      />

      <div className="w-full bg-white pb-12 font-[family-name:var(--font-exo)]">
        <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-4 px-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-16">
              <p className="text-[16px] font-medium text-[#dc2626]">{error}</p>
              <button
                type="button"
                onClick={() => void retryFetch()}
                className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
              >
                Retry
              </button>
            </div>
          ) : orders.length > 0 ? (
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                expanded={expandedId === order.id}
                onToggle={() =>
                  setExpandedId((current) =>
                    current === order.id ? null : order.id,
                  )
                }
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[16px] border border-[#e5e7eb] bg-white px-6 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-[#f0fdf4] text-[#16a34a]">
                <Package className="size-7" aria-hidden="true" />
              </span>

              <h2 className="mt-5 text-[20px] font-bold leading-7 text-[#101828]">
                No orders yet
              </h2>
              <p className="mt-2 max-w-[380px] text-[14px] font-medium leading-6 text-[#6a7282]">
                When you place an order, it will appear here.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-[8px] bg-[#16a34a] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
              >
                Start Shopping
              </Link>
            </div>
          )}
        </div>
      </div>

      <Features2 />
    </>
  );
}