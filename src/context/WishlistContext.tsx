"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { api } from "@/lib/api/services";
import type { ApiProduct } from "@/lib/api/types";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  AUTH_CHANGE_EVENT,
  currentSession,
} from "@/lib/api/token";

interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  category?: { name: string; slug: string };
  brand?: { name: string };
  inStock: boolean;
}

interface WishlistContextType {
  items: WishlistItem[];
  count: number;
  isLoading: boolean;
  error: string | null;
  fetchWishlist: () => Promise<void>;
  addItem: (productId: string) => Promise<void>;
  removeItem: (wishlistId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

function mapApiWishlistItem(apiItem: ApiProduct): WishlistItem {
  return {
    id: apiItem._id,
    productId: apiItem._id,
    title: apiItem.title,
    slug: apiItem.slug,
    imageCover: apiItem.imageCover,
    price: apiItem.price,
    priceAfterDiscount: apiItem.priceAfterDiscount,
    category: apiItem.category ? { name: apiItem.category.name, slug: apiItem.category.slug } : undefined,
    brand: apiItem.brand ? { name: apiItem.brand.name } : undefined,
    inStock: apiItem.quantity > 0,
  };
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWishlist = useCallback(async () => {
    // Yield before touching state so this can be called safely from effects.
    await Promise.resolve();

    // Guests have no backend wishlist; never call the authenticated endpoint.
    if (!currentSession()) {
      setItems([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await api.wishlist.get();
      const mappedItems = response.data.map(mapApiWishlistItem);
      setItems(mappedItems);
    } catch (err) {
      setError(getApiErrorMessage(err));
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addItem = useCallback(async (productId: string) => {
    setError(null);
    try {
      await api.wishlist.add({ productId });
      await fetchWishlist();
    } catch (err) {
      setError(getApiErrorMessage(err));
      throw err;
    }
  }, [fetchWishlist]);

  const removeItem = useCallback(async (wishlistId: string) => {
    setError(null);
    try {
      await api.wishlist.remove(wishlistId);
      await fetchWishlist();
    } catch (err) {
      setError(getApiErrorMessage(err));
      throw err;
    }
  }, [fetchWishlist]);

  const isInWishlist = useCallback((productId: string) => {
    return items.some((item) => item.productId === productId);
  }, [items]);

  // Load on mount and reset when the signed-in user changes so one user's
  // wishlist never leaks into another user's session.
  useEffect(() => {
    const handleAuthChange = () => {
      setItems([]);
      void fetchWishlist();
    };

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    };
  }, [fetchWishlist]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isLoading,
        error,
        fetchWishlist,
        addItem,
        removeItem,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
