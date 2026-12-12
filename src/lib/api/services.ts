import { apiFetch } from "./client";
import { currentSession, getSessionRevision } from "./token";
import type {
  AddressData,
  ApiAddressesResponse,
  ApiAddressAddResponse,
  ApiAddressResponse,
  ApiBrand,
  ApiCartItemResponse,
  ApiCartResponse,
  ApiCategory,
  ApiCheckoutSessionResponse,
  ApiOrderResponse,
  ApiPaginatedResponse,
  ApiPaginatedReviewsResponse,
  ApiProduct,
  ApiReview,
  ApiSubcategory,
  ApiUserOrdersResponse,
  ApiUserProfile,
  ApiWishlistItemResponse,
  ApiWishlistResponse,
  ApplyCouponData,
  AuthResponse,
  ChangePasswordData,
  CheckoutSessionData,
  CreateOrderData,
  ForgotPasswordData,
  ProductIdData,
  ProductListParams,
  ResetPasswordData,
  ReviewData,
  SigninData,
  SignupData,
  UpdateCartQuantityData,
  UpdateUserData,
  VerifyResetCodeData,
} from "./types";

function buildQuery(params?: ProductListParams): string {
  if (!params) {
    return "";
  }

  const searchParams = new URLSearchParams();

  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }
  if (params.sort) {
    searchParams.set("sort", params.sort);
  }
  if (params.keyword) {
    searchParams.set("keyword", params.keyword);
  }
  if (params.brand) {
    searchParams.set("brand", params.brand);
  }
  if (params.priceGte !== undefined) {
    searchParams.set("price[gte]", String(params.priceGte));
  }
  if (params.priceLte !== undefined) {
    searchParams.set("price[lte]", String(params.priceLte));
  }
  if (params.categoryIn) {
    searchParams.set("category[in]", params.categoryIn);
  }
  if (params.page !== undefined) {
    searchParams.set("page", String(params.page));
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

let profileRequest: {
  revision: number;
  promise: Promise<ApiUserProfile>;
} | null = null;

function getMe(): Promise<ApiUserProfile> {
  const revision = getSessionRevision();
  if (profileRequest?.revision === revision) {
    return profileRequest.promise;
  }

  profileRequest = null;
  const promise = apiFetch<{ data: ApiUserProfile }>("/users/getMe", {
    auth: true,
  }).then((response) => {
    if (!response?.data?._id || !response.data.name?.trim()) {
      throw new Error("FreshCart did not return a user profile.");
    }
    return response.data;
  }).catch((error: unknown) => {
    if (profileRequest?.promise === promise) profileRequest = null;
    throw error;
  });

  if (currentSession()) profileRequest = { revision, promise };
  return promise;
}

async function updateMe(payload: UpdateUserData) {
  const response = await apiFetch<ApiUserProfile>("/users/updateMe", {
    method: "PUT",
    body: payload,
    auth: true,
  });
  profileRequest = null;
  return response;
}

export const api = {
  auth: {
    signIn: (credentials: SigninData, remember: boolean) =>
      apiFetch<AuthResponse>("/auth/signin", {
        method: "POST",
        body: credentials,
        remember,
      }),
    signUp: (user: SignupData) =>
      apiFetch<AuthResponse>("/auth/signup", { method: "POST", body: user, remember: true }),
    forgotPassword: (payload: ForgotPasswordData) =>
      apiFetch<unknown>("/auth/forgotPasswords", {
        method: "POST",
        body: payload,
      }),
    verifyResetCode: (payload: VerifyResetCodeData) =>
      apiFetch<unknown>("/auth/verifyResetCode", {
        method: "POST",
        body: payload,
      }),
    resetPassword: (payload: ResetPasswordData) =>
      apiFetch<unknown>("/auth/resetPassword", {
        method: "PUT",
        body: payload,
      }),
    changePassword: (payload: ChangePasswordData) =>
      apiFetch<unknown>("/users/changeMyPassword", {
        method: "PUT",
        body: payload,
        auth: true,
      }),
    updateMe,
    verifyToken: () =>
      apiFetch<unknown>("/auth/verifyToken", { method: "GET", auth: true }),
    getMe,
  },

  user: {
    getProfile: getMe,
    updateProfile: updateMe,
  },

  products: {
    getAll: (params?: ProductListParams) =>
      apiFetch<ApiPaginatedResponse<ApiProduct>>(
        `/products${buildQuery(params)}`,
      ),
    getById: (productId: string) =>
      apiFetch<{ data: ApiProduct }>(`/products/${productId}`).then(
        (response) => response.data,
      ),
    getReviews: (productId: string, params?: ProductListParams) =>
      apiFetch<ApiPaginatedReviewsResponse>(
        `/products/${productId}/reviews${buildQuery(params)}`,
      ),
    createReview: (productId: string, payload: ReviewData) =>
      apiFetch<ApiReview>(`/products/${productId}/reviews`, {
        method: "POST",
        body: payload,
        auth: true,
      }),
  },

  categories: {
    getAll: () =>
      apiFetch<ApiPaginatedResponse<ApiCategory>>(`/categories`).then(
        (res) => res.data,
      ),
    getById: (categoryId: string) =>
      apiFetch<ApiCategory>(`/categories/${categoryId}`),
    getSubcategories: () =>
      apiFetch<ApiPaginatedResponse<ApiSubcategory>>(`/subcategories`).then(
        (res) => res.data,
      ),
    getSubcategoryById: (subcategoryId: string) =>
      apiFetch<ApiSubcategory>(`/subcategories/${subcategoryId}`),
    getSubcategoriesByCategory: (categoryId: string) =>
      apiFetch<ApiPaginatedResponse<ApiSubcategory>>(
        `/categories/${categoryId}/subcategories`,
      ).then((res) => res.data),
  },

  brands: {
    getAll: () =>
      apiFetch<ApiPaginatedResponse<ApiBrand>>(`/brands`).then((res) => res.data),
    getById: (brandId: string) => apiFetch<ApiBrand>(`/brands/${brandId}`),
  },

  cart: {
    add: (payload: ProductIdData) =>
      apiFetch<ApiCartItemResponse>("/cart", {
        method: "POST",
        body: payload,
        auth: true,
        version: 2,
      }),
    get: () =>
      apiFetch<ApiCartResponse>("/cart", {
        method: "GET",
        auth: true,
        version: 2,
      }),
    updateQuantity: (productId: string, payload: UpdateCartQuantityData) =>
      apiFetch<ApiCartItemResponse>(`/cart/${productId}`, {
        method: "PUT",
        body: payload,
        auth: true,
        version: 2,
      }),
    remove: (productId: string) =>
      apiFetch<ApiCartItemResponse>(`/cart/${productId}`, {
        method: "DELETE",
        auth: true,
        version: 2,
      }),
    clear: () =>
      apiFetch<unknown>("/cart", {
        method: "DELETE",
        auth: true,
        version: 2,
      }),
    applyCoupon: (payload: ApplyCouponData) =>
      apiFetch<ApiCartItemResponse>("/cart/applyCoupon", {
        method: "PUT",
        body: payload,
        auth: true,
        version: 2,
      }),
  },

  orders: {
    createCashOrder: (cartId: string, payload: CreateOrderData) =>
      apiFetch<ApiOrderResponse>(`/orders/${cartId}`, {
        method: "POST",
        body: payload,
        auth: true,
        version: 2,
      }),
    getUserOrders: (userId: string) =>
      apiFetch<ApiUserOrdersResponse>(`/orders/user/${userId}`, {
        method: "GET",
        auth: true,
      }),
    // The server adds the return URL itself, so the browser cannot redirect payments elsewhere.
    createCheckoutSession: (cartId: string, payload: CheckoutSessionData) =>
      apiFetch<ApiCheckoutSessionResponse>(
        `/orders/checkout-session/${cartId}`,
        { method: "POST", body: payload, auth: true },
      ),
  },

  wishlist: {
    add: (payload: ProductIdData) =>
      apiFetch<ApiWishlistItemResponse>("/wishlist", {
        method: "POST",
        body: payload,
        auth: true,
      }),
    remove: (wishlistId: string) =>
      apiFetch<unknown>(`/wishlist/${wishlistId}`, {
        method: "DELETE",
        auth: true,
      }),
    get: () => apiFetch<ApiWishlistResponse>("/wishlist", { method: "GET", auth: true }),
  },

  addresses: {
    add: (payload: AddressData) =>
      apiFetch<ApiAddressAddResponse>("/addresses", {
        method: "POST",
        body: payload,
        auth: true,
      }),
    remove: (addressId: string) =>
      apiFetch<unknown>(`/addresses/${addressId}`, {
        method: "DELETE",
        auth: true,
      }),
    get: (addressId: string) =>
      apiFetch<ApiAddressResponse>(`/addresses/${addressId}`, {
        method: "GET",
        auth: true,
      }),
    getUserAddresses: () =>
      apiFetch<ApiAddressesResponse>("/addresses", {
        method: "GET",
        auth: true,
      }),
  },

  reviews: {
    getByProduct: (productId: string, params?: ProductListParams) =>
      apiFetch<ApiPaginatedReviewsResponse>(
        `/products/${productId}/reviews${buildQuery(params)}`,
      ),
    create: (productId: string, payload: ReviewData) =>
      apiFetch<ApiReview>(`/products/${productId}/reviews`, {
        method: "POST",
        body: payload,
        auth: true,
      }),
    getAll: (params?: ProductListParams) =>
      apiFetch<ApiPaginatedReviewsResponse>(
        `/reviews${buildQuery(params)}`,
      ),
    getById: (reviewId: string) =>
      apiFetch<ApiReview>(`/reviews/${reviewId}`),
    update: (reviewId: string, payload: ReviewData) =>
      apiFetch<ApiReview>(`/reviews/${reviewId}`, {
        method: "PUT",
        body: payload,
        auth: true,
      }),
    delete: (reviewId: string) =>
      apiFetch<unknown>(`/reviews/${reviewId}`, {
        method: "DELETE",
        auth: true,
      }),
  },
};
