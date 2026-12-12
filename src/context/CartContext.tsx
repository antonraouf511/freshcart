"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { api } from "@/lib/api/services";
import type { ApiCartItemResponse, ApiCartProduct, ApiCartResponse, ApiProduct } from "@/lib/api/types";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  AUTH_CHANGE_EVENT,
  currentSession,
} from "@/lib/api/token";

interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  title: string;
  slug: string;
  imageCover: string;
  priceAfterDiscount?: number;
  category?: { name: string; slug: string };
}

interface CartContextType {
  items: CartItem[];
  cartId: string | null;
  totalItems: number;
  subtotal: number;
  total: number;
  isLoading: boolean;
  error: string | null;
  fetchCart: () => Promise<void>;
  addItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (couponName: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const GUEST_CART_KEY = "freshcart_guest_cart";

function readGuestCart(): CartItem[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(GUEST_CART_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(
      (item): item is CartItem =>
        typeof item?.productId === "string" &&
        /^[a-f\d]{24}$/i.test(item.productId) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        typeof item.title === "string" &&
        typeof item.slug === "string" &&
        typeof item.imageCover === "string",
    );
  } catch {
    return [];
  }
}

function saveGuestCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Keep the cart in memory if storage is unavailable.
  }
}

function mapGuestProduct(product: ApiProduct): CartItem {
  return {
    productId: product._id,
    quantity: 1,
    price: product.price,
    title: product.title,
    slug: product.slug,
    imageCover: product.imageCover,
    priceAfterDiscount: product.priceAfterDiscount,
    category: product.category
      ? { name: product.category.name, slug: product.category.slug }
      : undefined,
  };
}

function mapApiCartProduct(apiProduct: ApiCartProduct): CartItem {
  const product = apiProduct.product;
  return {
    productId: product?._id ?? apiProduct._id,
    quantity: apiProduct.count,
    price: apiProduct.price,
    title: product?.title ?? "Unknown Product",
    slug: product?.slug ?? "",
    imageCover: product?.imageCover ?? "",
    priceAfterDiscount: product?.priceAfterDiscount,
    category: product?.category ? { name: product.category.name, slug: product.category.slug } : undefined,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const guestItemsRef = useRef<CartItem[]>([]);
  const guestLoadedRef = useRef(false);
  const activeRequestRef = useRef(0);
  const cartFetchRef = useRef<{ revision: number; promise: Promise<void> } | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [subtotal, setSubtotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyGuestCart = useCallback((nextItems: CartItem[]) => {
    guestItemsRef.current = nextItems;
    guestLoadedRef.current = true;
    saveGuestCart(nextItems);
    setItems(nextItems);
    setCartId(null);
    const amount = nextItems.reduce(
      (sum, item) => sum + (item.priceAfterDiscount ?? item.price) * item.quantity,
      0,
    );
    setSubtotal(amount);
    setTotal(amount);
  }, []);

  const getGuestItems = useCallback(() => {
    if (!guestLoadedRef.current) {
      guestItemsRef.current = readGuestCart();
      guestLoadedRef.current = true;
    }
    return guestItemsRef.current;
  }, []);

  /** Applies a backend cart response. Backend totals are the source of truth. */
  const applyCartResponse = useCallback(
    (response: ApiCartResponse | { data: ApiCartResponse["data"]; cartId?: string }) => {
      const cart = response.data;
      setItems(cart.products.map(mapApiCartProduct));
      setCartId(
        ("cartId" in response ? response.cartId : undefined) ?? cart._id ?? null,
      );
      const cartSubtotal = cart.totalCartPrice ?? 0;
      setSubtotal(cartSubtotal);
      setTotal(
        cart.totalAfterDiscount ??
          cart.totalPriceAfterDiscount ??
          cartSubtotal,
      );
    },
    [],
  );

  const resetCart = useCallback(() => {
    setItems([]);
    setCartId(null);
    setSubtotal(0);
    setTotal(0);
  }, []);

  const fetchCart = useCallback(async () => {
    const revision = currentSession();
    if (!revision) {
      ++activeRequestRef.current;
      applyGuestCart(getGuestItems());
      setError(null);
      setIsLoading(false);
      return;
    }

    if (cartFetchRef.current?.revision === revision) {
      return cartFetchRef.current.promise;
    }

    const requestId = ++activeRequestRef.current;
    const promise = (async () => {
      setIsLoading(true);
      setError(null);
      try {
        let response: ApiCartResponse | ApiCartItemResponse = await api.cart.get();
        for (const item of [...getGuestItems()]) {
          if (currentSession() !== revision) return;

          const existing = response.data.products.find(
            (cartItem) => cartItem.product?._id === item.productId,
          );
          if (existing) {
            response = await api.cart.updateQuantity(item.productId, {
              count: existing.count + item.quantity,
            });
          } else {
            response = await api.cart.add({ productId: item.productId });
            if (item.quantity > 1) {
              response = await api.cart.updateQuantity(item.productId, {
                count: item.quantity,
              });
            }
          }

          guestItemsRef.current = guestItemsRef.current.filter(
            (guestItem) => guestItem.productId !== item.productId,
          );
          saveGuestCart(guestItemsRef.current);
        }

        if (currentSession() === revision && activeRequestRef.current === requestId) {
          applyCartResponse(response);
        }
      } catch (err) {
        if (currentSession() === revision && activeRequestRef.current === requestId) {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (currentSession() === revision && activeRequestRef.current === requestId) {
          setIsLoading(false);
        }
      }
    })();

    cartFetchRef.current = { revision, promise };
    await promise;
    if (cartFetchRef.current?.promise === promise) cartFetchRef.current = null;
  }, [applyCartResponse, applyGuestCart, getGuestItems]);

  const removeItem = useCallback(
    async (productId: string) => {
      setError(null);
      if (!currentSession()) {
        applyGuestCart(getGuestItems().filter((item) => item.productId !== productId));
        return;
      }
      try {
        const response = await api.cart.remove(productId);
        applyCartResponse(response);
      } catch (err) {
        setError(getApiErrorMessage(err));
        throw err;
      }
    },
    [applyCartResponse, applyGuestCart, getGuestItems],
  );

  const addItem = useCallback(
    async (productId: string) => {
      setError(null);
      if (!currentSession()) {
        try {
          const product = await api.products.getById(productId);
          if (currentSession()) throw new Error("Your session changed. Please try again.");
          const guestItems = getGuestItems();
          const existing = guestItems.find((item) => item.productId === productId);
          applyGuestCart(
            existing
              ? guestItems.map((item) =>
                  item.productId === productId
                    ? { ...item, quantity: item.quantity + 1 }
                    : item,
                )
              : [...guestItems, mapGuestProduct(product)],
          );
        } catch (err) {
          setError(getApiErrorMessage(err));
          throw err;
        }
        return;
      }
      try {
        const response = await api.cart.add({ productId });
        applyCartResponse(response);
      } catch (err) {
        setError(getApiErrorMessage(err));
        throw err;
      }
    },
    [applyCartResponse, applyGuestCart, getGuestItems],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        await removeItem(productId);
        return;
      }
      setError(null);
      if (!currentSession()) {
        applyGuestCart(
          getGuestItems().map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
        );
        return;
      }
      try {
        const response = await api.cart.updateQuantity(productId, {
          count: quantity,
        });
        applyCartResponse(response);
      } catch (err) {
        setError(getApiErrorMessage(err));
        throw err;
      }
    },
    [applyCartResponse, applyGuestCart, getGuestItems, removeItem],
  );

  const clearCart = useCallback(async () => {
    setError(null);
    if (!currentSession()) {
      applyGuestCart([]);
      return;
    }
    try {
      await api.cart.clear();
      resetCart();
    } catch (err) {
      setError(getApiErrorMessage(err));
      throw err;
    }
  }, [applyGuestCart, resetCart]);

  const applyCoupon = useCallback(
    async (couponName: string) => {
      if (!currentSession()) {
        throw new Error("Please sign in to apply a promo code.");
      }
      try {
        const response = await api.cart.applyCoupon({ couponName });
        applyCartResponse(response);
      } catch (err) {
        // Coupon errors are shown inline by OrderSummary; do not replace the
        // whole cart page with a global error state.
        throw err;
      }
    },
    [applyCartResponse],
  );

  // There is no remove-coupon endpoint in the Postman collection: refetching
  // the cart is the only way to clear a coupon without inventing an endpoint.
  const removeCoupon = useCallback(async () => {
    setError(null);
    if (!currentSession()) return;
    try {
      await fetchCart();
    } catch (err) {
      setError(getApiErrorMessage(err));
      throw err;
    }
  }, [fetchCart]);

  // Load the cart on mount and keep it in sync when the signed-in user changes.
  // This prevents a previous user's cart from leaking into a new session.
  useEffect(() => {
    const handleAuthChange = () => {
      resetCart();
      setIsLoading(Boolean(currentSession()));
      void fetchCart();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === GUEST_CART_KEY && !currentSession()) {
        guestLoadedRef.current = false;
        void fetchCart();
      }
    };

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [fetchCart, resetCart]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartId,
        totalItems,
        subtotal,
        total,
        isLoading,
        error,
        fetchCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
