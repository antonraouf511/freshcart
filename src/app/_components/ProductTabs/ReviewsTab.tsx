"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { currentSession } from "@/lib/api/token";
import { notify } from "@/lib/notifications";
import { useApiQuery } from "@/lib/api/hooks";
import { api } from "@/lib/api/services";
import type { ApiPaginatedReviewsResponse } from "@/lib/api/types";

interface ReviewsTabProps {
  productId: string;
  rating: number;
  reviewsCount: number;
}

export default function ReviewsTab({
  productId,
  rating,
  reviewsCount,
}: ReviewsTabProps) {
  // Form state changes must not trigger a background fetch that replaces the
  // editor with a loading error when a submission fails offline.
  const queryKey = useMemo(() => ["reviews", productId], [productId]);
  const {
    data: reviewsData,
    error,
    isLoading,
    refetch,
  } = useApiQuery<ApiPaginatedReviewsResponse>(
    queryKey,
    () => api.reviews.getByProduct(productId),
  );

  const reviews = reviewsData?.data ?? [];
  const [writing, setWriting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const fields = new FormData(event.currentTarget);
    const review = String(fields.get("review") ?? "").trim();
    const rating = Number(fields.get("rating"));
    if (!review || !rating) {
      notify.warning("Choose a rating and enter your review.");
      return;
    }

    setSubmitting(true);
    try {
      await api.reviews.create(productId, { review, rating });
      notify.success("Review submitted successfully.");
      setWriting(false);
      refetch();
    } catch (error) {
      notify.failure(error, "Could not submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Image
            key={i}
            src="/product-info/icons/star-filled.svg"
            alt=""
            width={20}
            height={17}
            unoptimized
            className="h-[17px] w-[20px]"
          />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Image
            key={i}
            src="/product-info/icons/star-half.svg"
            alt=""
            width={20}
            height={17}
            unoptimized
            className="h-[17px] w-[20px]"
          />
        );
      } else {
        stars.push(
          <Image
            key={i}
            src="/product-info/icons/star-empty.svg"
            alt=""
            width={20}
            height={17}
            unoptimized
            className="h-[17px] w-[20px]"
          />
        );
      }
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex w-full flex-col items-center gap-4 py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#16a34a] border-t-transparent" />
        <p className="text-[16px] font-medium text-[#6a7282]">Loading reviews...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-[16px] font-medium text-[#dc2626]">{error.message}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="cursor-pointer rounded-[8px] bg-[#16a34a] px-6 py-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-[#15803d]"
        >
          Retry
        </button>
      </div>
    );
  }

  const reviewAction = writing ? (
    <form onSubmit={submitReview} className="flex w-full max-w-lg flex-col gap-4 text-left text-sm font-medium text-[#364153]">
      <label className="flex flex-col gap-2">
        Rating
        <select name="rating" defaultValue="" required className="h-11 rounded-lg border border-[#e5e7eb] px-3 focus:outline-[#16a34a]">
          <option value="" disabled>Choose a rating</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} {value === 1 ? "star" : "stars"}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2">
        Your review
        <textarea name="review" rows={4} required className="rounded-lg border border-[#e5e7eb] p-3 focus:outline-[#16a34a]" />
      </label>
      <div className="flex items-center gap-4">
        <button disabled={submitting} className="cursor-pointer rounded-lg bg-[#16a34a] px-5 py-3 font-semibold text-white disabled:opacity-60">
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
        <button type="button" disabled={submitting} onClick={() => setWriting(false)} className="cursor-pointer">
          Cancel
        </button>
      </div>
    </form>
  ) : (
    <button
      type="button"
      onClick={() => {
        if (currentSession()) setWriting(true);
        else notify.warning("Please sign in to write a review.");
      }}
      className="mt-4 cursor-pointer text-[16px] leading-[20px] font-medium text-[#16a34a] transition-colors duration-200 hover:text-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
    >
      Write a Review
    </button>
  );

  if (reviews.length === 0) {
    return (
      <div className="flex w-full flex-col items-center gap-4 py-16">
        <span
          aria-hidden="true"
          className="mx-auto mb-3 h-9 w-9 bg-[#d1d5dc] [mask-image:url(/product-tabs/icons/reviews.svg)]"
        />
        <p className="text-[16px] leading-[24px] text-[#6a7282]">
          No reviews yet. Be the first to review this product!
        </p>
        {reviewAction}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex w-full flex-col items-start gap-8 md:flex-row md:items-center">
        <div className="text-center">
          <div className="mb-2 text-[48px] leading-[1] font-bold text-[#101828]">
            {rating.toFixed(1)}
          </div>
          <div className="flex items-center justify-center">
            {renderStars(rating)}
          </div>
          <p className="mt-2 text-[14px] leading-[20px] text-[#6a7282]">
            Based on {reviewsCount} reviews
          </p>
        </div>

        <div className="w-full min-w-0 flex-1">
          {[
            { stars: 5, width: "25%", label: "25%" },
            { stars: 4, width: "60%", label: "60%" },
            { stars: 3, width: "25%", label: "25%" },
            { stars: 2, width: "5%", label: "5%" },
            { stars: 1, width: "5%", label: "5%" },
          ].map((row) => (
            <div key={row.stars} className="mb-2 flex items-center gap-3">
              <span className="w-8 shrink-0 text-[14px] leading-[20px] whitespace-nowrap text-[#4a5565]">
                {row.stars} star
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#e5e7eb]">
                <div
                  className={`h-full rounded-full bg-[#fcc800] transition-all duration-300 w-[${row.width}]`}
                />
              </div>
              <span className="w-10 shrink-0 text-[14px] leading-[20px] text-[#6a7282]">
                {row.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#e5e7eb] pt-6">
        <div className="mb-6">{reviewAction}</div>
        <div className="flex w-full flex-col gap-6">
          {reviews.map((review) => (
            <div key={review._id} className="flex w-full flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3f4f6]">
                    <span className="text-[16px] font-semibold text-[#16a34a]">
                      {review.user?.name?.charAt(0).toUpperCase() ?? "U"}
                    </span>
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold leading-[20px] text-[#101828]">
                      {review.user?.name ?? "Anonymous"}
                    </p>
                    <p className="text-[12px] leading-[16px] text-[#6a7282]">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {renderStars(review.rating)}
                </div>
              </div>
              <p className="text-[14px] leading-[22px] text-[#4a5565]">
                {review.review}
              </p>
            </div>
          ))}
        </div>

        {reviewsData && reviewsData.metadata.currentPage < reviewsData.metadata.numberOfPages && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => void refetch()}
              className="cursor-pointer rounded-[8px] border border-[#e5e7eb] bg-white px-6 py-2 text-[14px] font-medium text-[#364153] transition-colors hover:border-[#16a34a] hover:text-[#16a34a]"
            >
              Load More Reviews
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
