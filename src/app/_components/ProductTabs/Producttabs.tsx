"use client";

import Image from "next/image";
import { useState } from "react";

import ReviewsTab from "./ReviewsTab";

type TabId = "details" | "reviews" | "shipping";

export interface ProductTabsProps {
  category?: string;
  subcategory?: string;
  brand?: string;
  itemsSold?: string;
  description?: string;
  features?: string[];
  reviews?: number;
  rating?: number;
  productId?: string;
}

interface ProductTabsData {
  category: string;
  subcategory: string;
  brand: string;
  itemsSold: string;
  description: string;
  features: string[];
  reviews: number;
  rating: number;
}

const defaultProduct: ProductTabsData = {
  category: "Women's Fashion",
  subcategory: "Women's Clothing",
  brand: "DeFacto",
  itemsSold: "0 sold",
  description:
    "Material Polyester Blend Colour Name Multicolour Department Women",
  features: [
    "Premium Quality Product",
    "100% Authentic Guarantee",
    "Fast & Secure Packaging",
    "Quality Tested",
  ],
  reviews: 18,
  rating: 4.8,
};

interface Tab {
  id: TabId;
  label: string;
  icon: string;
}

const shippingGroups = [
  {
    title: "Shipping Information",
    icon: "[mask-image:url(/product-info/icons/truck.svg)] h-4 w-5",
    items: [
      "Standard delivery in 3-5 business days",
      "Express delivery available in major cities",
      "Cash on delivery supported nationwide",
    ],
  },
  {
    title: "Returns & Refunds",
    icon: "[mask-image:url(/product-info/icons/return.svg)] h-4 w-5",
    items: [
      "14-day free return window",
      "Item must be unused with original tags",
      "Refunds processed within 7 business days",
      "Free returns for damaged or wrong items",
    ],
  },
];

const cardShadow =
  "shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]";

const maskClass =
  "absolute block bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:100%_100%]";

const iconMask =
  "block shrink-0 [mask-position:center] [mask-repeat:no-repeat] [mask-size:100%_100%]";

export default function ProductTabs({
  category = defaultProduct.category,
  subcategory = defaultProduct.subcategory,
  brand = defaultProduct.brand,
  itemsSold = defaultProduct.itemsSold,
  description = defaultProduct.description,
  features = defaultProduct.features,
  reviews = defaultProduct.reviews,
  rating = defaultProduct.rating,
  productId,
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("details");

  const product: ProductTabsData = {
    category,
    subcategory,
    brand,
    itemsSold,
    description,
    features,
    reviews,
    rating,
  };

  const tabs: Tab[] = [
    {
      id: "details",
      label: "Product Details",
      icon: "[mask-image:url(/product-tabs/icons/product-details.svg)] inset-0",
    },
    {
      id: "reviews",
      label: `Reviews (${product.reviews})`,
      icon: "[mask-image:url(/product-tabs/icons/reviews.svg)] -top-[0.875px] h-[14.875px] w-[17.5px]",
    },
    {
      id: "shipping",
      label: "Shipping & Returns",
      icon: "[mask-image:url(/product-tabs/icons/shipping.svg)] inset-0",
    },
  ];

  const infoRows = [
    { label: "Category", value: product.category },
    { label: "Subcategory", value: product.subcategory },
    { label: "Brand", value: product.brand },
    { label: "Items Sold", value: product.itemsSold },
  ];

  return (
    <section className="py-8 w-full font-(family-name:--font-exo)">
      <div className="mx-auto w-full max-w-[1536px] px-4">
        <div
          className={`flex w-full flex-col items-center gap-6 overflow-clip rounded-[8px] bg-white pb-6 ${cardShadow}`}
        >
          <div className="w-full shrink-0 border-b border-[#e5e7eb]">
            <div
              role="tablist"
              aria-label="Product information"
              className="flex w-full items-start overflow-x-auto pb-[15px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:pb-0"
            >
              {tabs.map((tab) => {
                const isActive = tab.id === activeTab;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`product-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls="product-tabpanel"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex h-[58px] shrink-0 cursor-pointer items-center gap-2 px-6 text-[16px] leading-[24px] font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#16a34a] ${
                      isActive
                        ? "bg-[rgba(240,253,244,0.5)] pt-4 pb-[18px] text-[#16a34a]"
                        : "pt-[16.5px] pb-[17.5px] text-[#4a5565]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="relative block h-[14px] w-[17.5px] shrink-0"
                    >
                      <span className={`${maskClass} ${tab.icon}`} />
                    </span>

                    <span>{tab.label}</span>

                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#16a34a]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={activeTab}
            role="tabpanel"
            id="product-tabpanel"
            aria-labelledby={`product-tab-${activeTab}`}
            className="flex p-6 min-h-[502.5px] w-full flex-col items-start gap-6 transition-opacity duration-200 starting:opacity-0 lg:min-h-[262px]"
          >
            {activeTab === "details" ? (
              <>
                <div className="flex w-full flex-col items-start gap-3">
                  <h3 className="w-full text-[18px] leading-[28px] font-semibold text-[#101828]">
                    About this Product
                  </h3>
                  <p className="w-full text-[16px] leading-[26px] font-medium text-[#4a5565]">
                    {product.description}
                  </p>
                </div>

                <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
                  <div className="flex w-full min-w-0 flex-1 flex-col items-start gap-3 self-stretch rounded-[8px] bg-[#f9fafb] p-4">
                    <h4 className="w-full text-[16px] leading-[24px] font-medium text-[#101828]">
                      Product Information
                    </h4>
                    <ul className="flex w-full flex-col items-start gap-2">
                      {infoRows.map((row) => (
                        <li key={row.label} className="flex w-full items-start justify-between">
                          <span className="text-[14px] leading-[20px] font-medium text-[#6a7282]">
                            {row.label}
                          </span>
                          <span className="text-[14px] leading-[20px] font-medium text-[#101828]">
                            {row.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex w-full min-w-0 flex-1 flex-col items-start gap-3 self-stretch rounded-[8px] bg-[#f9fafb] p-4">
                    <h4 className="w-full text-[16px] leading-[24px] font-medium text-[#101828]">
                      Key Features
                    </h4>
                    <ul className="flex w-full flex-col items-start gap-[7.5px]">
                      {product.features.map((feature) => (
                        <li key={feature} className="flex w-full items-center">
                          <span className="mr-2 flex h-[14px] w-[17.5px] shrink-0 items-center justify-center">
                            <Image
                              src="/product-tabs/icons/check.svg"
                              alt=""
                              width={17.5}
                              height={14}
                              unoptimized
                              className="h-[14px] w-[17.5px]"
                            />
                          </span>
                          <span className="text-[14px] leading-[20px] font-medium whitespace-nowrap text-[#4a5565]">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === "reviews" ? (
              <ReviewsTab
                productId={productId ?? ""}
                rating={product.rating}
                reviewsCount={product.reviews}
              />
            ) : null}

            {activeTab === "shipping" ? (
              <div className="flex w-full flex-col gap-4">
                <div className="flex w-full flex-col gap-4 lg:flex-row">
                  {shippingGroups.map((group) => (
                    <div
                      key={group.title}
                      className="flex w-full min-w-0 flex-1 flex-col items-start gap-4 rounded-[8px] bg-[#f0fdf4] p-6"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#16a34a]">
                          <span
                            aria-hidden="true"
                            className={`${iconMask} bg-white ${group.icon}`}
                          />
                        </span>
                        <h4 className="text-[16px] leading-[24px] font-semibold text-[#101828]">
                          {group.title}
                        </h4>
                      </div>

                      <ul className="flex w-full flex-col items-start gap-3">
                        {group.items.map((item) => (
                          <li key={item} className="flex w-full items-center">
                            <span className="mr-2 flex h-[14px] w-[17.5px] shrink-0 items-center justify-center">
                              <Image
                                src="/product-tabs/icons/check.svg"
                                alt=""
                                width={17.5}
                                height={14}
                                unoptimized
                                className="h-[14px] w-[17.5px]"
                              />
                            </span>
                            <span className="text-[14px] leading-[20px] font-medium text-[#4a5565]">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="flex w-full items-center gap-3 rounded-[8px] bg-[#f9fafb] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                    <span
                      aria-hidden="true"
                      className={`${iconMask} h-4 w-5 bg-[#16a34a] [mask-image:url(/product-info/icons/shield.svg)]`}
                    />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h4 className="text-[16px] leading-[24px] font-semibold text-[#101828]">
                      Buyer Protection Guarantee
                    </h4>
                    <p className="text-[14px] leading-[20px] font-medium text-[#6a7282]">
                      Full refund if your item is not as described or never
                      arrives.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}