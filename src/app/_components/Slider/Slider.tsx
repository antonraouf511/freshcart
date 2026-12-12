"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

import heroImage from "@/assets/1638e097-f57a-4719-987b-b63f9baff84b.png";

type HeroSlide = {
  heading: string[];
  description: string;
  accent: string;
  primaryAction: { label: string; href: string };
  secondaryAction: { label: string; href: string };
};

/**
 * Slide 1 uses the copy designed in Figma (nodes 23:1457 – 23:1466).
 * Slides 2 and 3 use the copy supplied by the project owner.
 */
const figmaSlide: HeroSlide = {
  heading: ["Fresh Products Delivered", "to your Door"],
  description: "Get 20% off your first order",
  accent: "text-[#00C950]",
  primaryAction: { label: "Shop Now", href: "/products" },
  secondaryAction: { label: "View Deals", href: "/products" },
};

const slides: HeroSlide[] = [
  figmaSlide,
  {
    heading: ["Premium Quality Guaranteed"],
    description: "Fresh from farm to your table",
    accent: "text-blue-500",
    primaryAction: { label: "Shop Now", href: "/products" },
    secondaryAction: { label: "Learn More", href: "/about" },
  },
  {
    heading: ["Fast & Reliable Delivery"],
    description: "Nationwide shipping available",
    accent: "text-purple-500",
    primaryAction: { label: "Order Now", href: "/products" },
    secondaryAction: { label: "Delivery Info", href: "/about" },
  },
];

export default function Slider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [entered, setEntered] = useState(false);

  // Flips one frame after the first paint so the initial slide animates in on
  // load instead of being rendered in its final position.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isActive = (index: number) => entered && index === activeIndex;

  /**
   * Content entrance: the element starts 24px lower and transparent, then
   * transitions to its resting position. `delay-*` supplies the stagger and
   * is only applied while visible, so outgoing content clears immediately.
   * Reduced-motion users get the final state with no transition at all.
   */
  const entrance = (index: number, delay: string) =>
    `transition-all duration-500 ease-out motion-reduce:transition-none! motion-reduce:translate-y-0! motion-reduce:opacity-100! ${
      isActive(index)
        ? `translate-y-0 opacity-100 ${delay}`
        : "translate-y-[24px] opacity-0 delay-0"
    }`;

  return (
    <section className="relative h-[320px] w-full overflow-hidden sm:h-[360px] lg:h-[400px]">
      <Swiper
        modules={[Navigation, Pagination]}
        loop
        navigation={{ prevEl: ".slider-prev", nextEl: ".slider-next" }}
        onSwiper={(swiper) => setActiveIndex(swiper.realIndex)}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        pagination={{
          el: ".slider-pagination",
          clickable: true,
          bulletClass:
            "h-[12px] w-[12px] cursor-pointer rounded-[6px] bg-white/50",
          bulletActiveClass: "w-[32px]! bg-white!",
        }}
        className="h-full w-full"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="h-full w-full">
            <div className="relative h-full w-full">
              <Image
                src={heroImage}
                alt=""
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />

              <div className="absolute inset-0 bg-linear-to-r from-[#00c950]/90 to-[#05df72]/50" />

              <div className="relative flex h-full items-center px-4 sm:px-6 lg:px-10 xl:px-16 2xl:pl-[211px] 2xl:pr-[32px]">
                <div className="flex max-w-[860px] flex-col items-start gap-[16px]">
                  <h2
                    className={`max-w-[384px] font-[family-name:var(--font-exo)] text-[24px] font-bold leading-[30px] text-white sm:text-[28px] sm:leading-[34px] lg:text-[30px] lg:leading-[36px] ${entrance(index, "delay-0")}`}
                  >
                    {slide.heading.map((line, lineIndex) => (
                      <span key={lineIndex} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>

                  <p
                    className={`font-[family-name:var(--font-exo)] text-[14px] font-medium leading-[20px] text-white sm:text-[16px] sm:leading-[24px] ${entrance(index, "delay-[120ms]")}`}
                  >
                    {slide.description}
                  </p>

                  <div className="pt-[0.58px] opacity-[0.978]">
                    <div
                      className={`flex items-start gap-[8px] ${entrance(index, "delay-[240ms]")}`}
                    >
                      <Link
                        href={slide.primaryAction.href}
                        className={`flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/50 bg-white px-[24px] py-[8px] font-[family-name:var(--font-exo)] text-[16px] font-semibold leading-[24px] whitespace-nowrap transition-transform duration-200 ease-[ease] hover:scale-105 ${slide.accent}`}
                      >
                        {slide.primaryAction.label}
                      </Link>
                      <Link
                        href={slide.secondaryAction.href}
                        className="flex cursor-pointer items-center justify-center rounded-[8px] border-2 border-white/50 px-[24px] py-[8px] font-[family-name:var(--font-exo)] text-[16px] font-semibold leading-[24px] whitespace-nowrap text-white transition-transform duration-200 ease-[ease] hover:scale-105"
                      >
                        {slide.secondaryAction.label}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="slider-pagination absolute bottom-[15px] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[8px]" />

      <button
        type="button"
        aria-label="Previous slide"
        className="slider-prev absolute top-1/2 left-[16px] z-10 hidden size-[48px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform duration-200 ease-[ease] [&:not(.swiper-button-disabled)]:hover:scale-105 sm:flex"
      >
        <svg
          aria-hidden="true"
          preserveAspectRatio="none"
          overflow="visible"
          className="block"
          width="22.5"
          height="18"
          viewBox="0 0 22.5 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            <path
              d="M5.95547 8.20547C5.51602 8.64492 5.51602 9.35859 5.95547 9.79805L12.7055 16.548C13.1449 16.9875 13.8586 16.9875 14.298 16.548C14.7375 16.1086 14.7375 15.3949 14.298 14.9555L8.34258 9L14.2945 3.04453C14.734 2.60508 14.734 1.89141 14.2945 1.45195C13.8551 1.0125 13.1414 1.0125 12.702 1.45195L5.95195 8.20195L5.95547 8.20547Z"
              fill="#00C950"
            />
          </g>
        </svg>
      </button>

      <button
        type="button"
        aria-label="Next slide"
        className="slider-next absolute top-1/2 right-[16px] z-10 hidden size-[48px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform duration-200 ease-[ease] [&:not(.swiper-button-disabled)]:hover:scale-105 sm:flex"
      >
        <svg
          aria-hidden="true"
          preserveAspectRatio="none"
          overflow="visible"
          className="block"
          width="22.5"
          height="18"
          viewBox="0 0 22.5 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g>
            <path
              d="M16.5621 8.20547C17.0016 8.64492 17.0016 9.35859 16.5621 9.79805L9.81211 16.548C9.37266 16.9875 8.65898 16.9875 8.21953 16.548C7.78008 16.1086 7.78008 15.3949 8.21953 14.9555L14.175 9L8.22305 3.04453C7.78359 2.60508 7.78359 1.89141 8.22305 1.45195C8.6625 1.0125 9.37617 1.0125 9.81563 1.45195L16.5656 8.20195L16.5621 8.20547Z"
              fill="#00C950"
            />
          </g>
        </svg>
      </button>
    </section>
  );
}
