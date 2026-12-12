"use client";

import { notify } from "@/lib/notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "./client";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export interface UseApiQueryResult<TData> {
  data: TData | undefined;
  error: ApiError | null;
  isLoading: boolean;
  refetch: () => void;
}

export function useApiQuery<TData>(
  queryKey: readonly unknown[],
  fetcher: () => Promise<TData>,
  options?: { enabled?: boolean },
): UseApiQueryResult<TData> {
  const [data, setData] = useState<TData | undefined>(undefined);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const enabled = options?.enabled !== false;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;

    fetcherRef.current()
      .then((result) => {
        if (cancelled) {
          return;
        }
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof ApiError
            ? err
            : new ApiError("Unexpected error while calling the API.", 0),
        );
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, enabled, nonce]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setNonce((current) => current + 1);
  }, []);

  return { data, error, isLoading, refetch };
}

export interface UseApiMutationResult<TData, TVariables> {
  mutate: (variables: TVariables) => void;
  mutateAsync: (variables: TVariables) => Promise<TData>;
  data: TData | undefined;
  error: ApiError | null;
  isLoading: boolean;
}

/**
 * Shared Add-to-Cart / Wishlist actions used by the catalog cards and the
 * product details page. All network calls stay inside the existing contexts.
 */
export function useProductActions() {
  const {
    items,
    addItem: addCartItem,
    updateQuantity,
  } = useCart();
  const {
    addItem: addWishlistItem,
    removeItem: removeWishlistItem,
    isInWishlist,
  } = useWishlist();

  const [pendingCartIds, setPendingCartIds] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [pendingWishlistIds, setPendingWishlistIds] = useState<
    ReadonlySet<string>
  >(new Set());

  const pendingCartRef = useRef<Set<string>>(new Set());
  const pendingWishlistRef = useRef<Set<string>>(new Set());

  const addToCart = useCallback(
    async (productId: string, _title: string, quantity = 1, stock?: number) => {
      if (!productId || pendingCartRef.current.has(productId)) return;

      pendingCartRef.current.add(productId);
      setPendingCartIds(new Set(pendingCartRef.current));

      try {
        const existingCount =
          items.find((item) => item.productId === productId)?.quantity ?? 0;

        if (stock !== undefined && existingCount + quantity > stock) {
          notify.warning("This product is unavailable in the requested quantity.");
          return;
        }
        await addCartItem(productId);

        if (quantity > 1) {
          await updateQuantity(productId, existingCount + quantity);
        }
      } catch (error) {
        notify.failure(error, "Could not add the requested quantity to your cart.");
      } finally {
        pendingCartRef.current.delete(productId);
        setPendingCartIds(new Set(pendingCartRef.current));
      }
    },
    [addCartItem, items, updateQuantity],
  );

  const toggleWishlist = useCallback(
    async (productId: string, title: string) => {
      if (!productId || pendingWishlistRef.current.has(productId)) return;

      pendingWishlistRef.current.add(productId);
      setPendingWishlistIds(new Set(pendingWishlistRef.current));

      try {
        if (isInWishlist(productId)) {
          await removeWishlistItem(productId);
          notify.success(`${title} removed from wishlist`);
        } else {
          await addWishlistItem(productId);
          notify.success(`${title} added to wishlist`);
        }
      } catch (error) {
        notify.failure(error, "Could not update your wishlist. Please try again.");
      } finally {
        pendingWishlistRef.current.delete(productId);
        setPendingWishlistIds(new Set(pendingWishlistRef.current));
      }
    },
    [addWishlistItem, isInWishlist, removeWishlistItem],
  );

  return {
    isWishlisted: isInWishlist,
    isCartPending: (productId: string) => pendingCartIds.has(productId),
    isWishlistPending: (productId: string) => pendingWishlistIds.has(productId),
    addToCart,
    toggleWishlist,
  };
}

export function useApiMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
): UseApiMutationResult<TData, TVariables> {
  const [data, setData] = useState<TData | undefined>(undefined);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const mutateAsync = useCallback(
    async (variables: TVariables): Promise<TData> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await mutationFn(variables);
        setData(result);
        return result;
      } catch (err) {
        const apiError =
          err instanceof ApiError
            ? err
            : new ApiError("Unexpected error while calling the API.", 0);
        setError(apiError);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [mutationFn],
  );

  const mutate = useCallback(
    (variables: TVariables) => {
      void mutateAsync(variables).catch(() => {
        // Error state is already handled inside mutateAsync.
      });
    },
    [mutateAsync],
  );

  return { mutate, mutateAsync, data, error, isLoading };
}
