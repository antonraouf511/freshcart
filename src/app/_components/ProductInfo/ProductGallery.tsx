"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface ProductGalleryProps {
  images: string[];
  title: string;
}

const cardShadow =
  "shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)]";

const arrowClass =
  "absolute top-1/2 z-[2] flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e5e7eb] bg-white/90 text-[#364153] shadow-[0_1px_3px_0_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] backdrop-blur-sm transition-[opacity,background-color,color] duration-200 hover:bg-white hover:text-[#16a34a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]";

const arrowVisibility =
  "lg:pointer-events-none lg:opacity-0 lg:group-hover/gallery:pointer-events-auto lg:group-hover/gallery:opacity-100 lg:focus-visible:pointer-events-auto lg:focus-visible:opacity-100";

export default function ProductGallery({
  images,
  title,
}: ProductGalleryProps) {
  const hasMultipleImages = images.length > 1;

  /** The design opens the gallery on its last slide, which holds the cover photo. */
  const [activeImage, setActiveImage] = useState(images.length - 1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const stripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previewCloseRef = useRef<HTMLButtonElement | null>(null);

  const stepImage = (delta: number) =>
    setActiveImage(
      (current) => (current + delta + images.length) % images.length,
    );

  // Keep the active thumbnail in view, including on first paint and on resize.
  useEffect(() => {
    const revealActiveThumb = () => {
      const strip = stripRef.current;
      const thumb = thumbRefs.current[activeImage];
      if (!strip || !thumb) return;

      const stripBox = strip.getBoundingClientRect();
      const thumbBox = thumb.getBoundingClientRect();

      if (thumbBox.left < stripBox.left) {
        strip.scrollLeft += thumbBox.left - stripBox.left;
      } else if (thumbBox.right > stripBox.right) {
        strip.scrollLeft += thumbBox.right - stripBox.right;
      }
    };

    revealActiveThumb();
    window.addEventListener("resize", revealActiveThumb);
    return () => window.removeEventListener("resize", revealActiveThumb);
  }, [activeImage]);

  // Escape closes the preview, arrows keep browsing while it is open.
  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (event.key === "ArrowLeft") {
        setActiveImage(
          (current) => (current - 1 + images.length) % images.length,
        );
      } else if (event.key === "ArrowRight") {
        setActiveImage((current) => (current + 1) % images.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    previewCloseRef.current?.focus();
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isLightboxOpen, images.length]);

  const handleCarouselKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // While the preview dialog is open it owns the arrow keys.
    if (isLightboxOpen || !hasMultipleImages) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepImage(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepImage(1);
    }
  };

  return (
    <div className="w-full shrink-0 lg:w-[248px] 2xl:w-[376px]">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} images`}
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        className={`group/gallery rounded-[12px] bg-white p-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16a34a] lg:sticky lg:top-0 ${cardShadow}`}
      >
        <div className="relative aspect-[344/469.08] w-full overflow-hidden">
          {images.map((src, index) => (
            <Image
              key={`${src}-${index}`}
              src={src}
              alt={`${title} - image ${index + 1} of ${images.length}`}
              fill
              unoptimized
              sizes="(min-width: 1536px) 344px, (min-width: 1024px) 216px, 100vw"
              aria-hidden={index !== activeImage}
              className={`object-contain transition-opacity duration-300 ease-out ${
                index === activeImage ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}

          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label={`Open larger preview of ${title}`}
            className="absolute inset-0 z-[1] cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#16a34a]"
          />

          {hasMultipleImages ? (
            <>
              <button
                type="button"
                onClick={() => stepImage(-1)}
                aria-label="Previous image"
                className={`${arrowClass} left-2 ${arrowVisibility}`}
              >
                <ChevronLeft className="size-[18px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepImage(1)}
                aria-label="Next image"
                className={`${arrowClass} right-2 ${arrowVisibility}`}
              >
                <ChevronRight className="size-[18px]" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {hasMultipleImages ? (
          <div className="h-[143.45px] overflow-hidden">
            <div
              ref={stripRef}
              className="flex h-full overflow-x-auto overflow-y-hidden pt-[5px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="ml-auto flex w-max gap-[2px]">
                {images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    ref={(element) => {
                      thumbRefs.current[index] = element;
                    }}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1} of ${images.length}`}
                    aria-current={index === activeImage}
                    className={`h-[133.45px] w-[100px] shrink-0 cursor-pointer border-4 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a] ${
                      index === activeImage
                        ? "border-[#6a7282]"
                        : "border-transparent hover:border-[#d1d5dc]"
                    }`}
                  >
                    <span className="relative block h-full w-full overflow-hidden">
                      <Image
                        src={src}
                        alt=""
                        fill
                        unoptimized
                        sizes="92px"
                        className="object-contain"
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {isLightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image preview`}
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            ref={previewCloseRef}
            onClick={(event) => {
              event.stopPropagation();
              setIsLightboxOpen(false);
            }}
            aria-label="Close preview"
            className="absolute top-4 right-4 z-[1] flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          {hasMultipleImages ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  stepImage(-1);
                }}
                aria-label="Previous image"
                className="absolute left-4 z-[1] flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  stepImage(1);
                }}
                aria-label="Next image"
                className="absolute right-4 z-[1] flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </>
          ) : null}

          <div
            onClick={(event) => event.stopPropagation()}
            className="relative h-[80vh] w-full max-w-[640px]"
          >
            <Image
              src={images[activeImage]}
              alt={`${title} - enlarged image`}
              fill
              unoptimized
              sizes="640px"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}