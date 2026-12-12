export interface ApiSubcategory {
  _id: string;
  name: string;
  slug: string;
  category?: string;
}

export interface ApiCategory {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface ApiBrand {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface ApiProduct {
  _id: string;
  id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  sold: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  images: string[];
  imageCover: string;
  subcategory?: ApiSubcategory[];
  category?: {
    _id: string;
    name: string;
    slug: string;
    image?: string;
  };
  brand?: ApiBrand;
  createdAt: string;
  updatedAt: string;
}

export interface ApiPaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number | null;
}

export interface ApiPaginatedResponse<T> {
  results: number;
  metadata: ApiPaginationMetadata;
  data: T[];
}

export interface ApiReview {
  _id: string;
  user: {
    _id: string;
    name: string;
  };
  rating: number;
  review: string;
  product: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiPaginatedReviewsResponse {
  results: number;
  metadata: ApiPaginationMetadata;
  data: ApiReview[];
}

export interface AuthResponse {
  expiresAt: number;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface SigninData {
  email: string;
  password: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface VerifyResetCodeData {
  resetCode: string;
}

export interface ResetPasswordData {
  email: string;
  newPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  password: string;
  rePassword: string;
}

export interface UpdateUserData {
  name: string;
  email: string;
  phone: string;
}

export interface ProductIdData {
  productId: string;
}

export interface UpdateCartQuantityData {
  count: number;
}

export interface ApplyCouponData {
  couponName: string;
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface CreateOrderData {
  shippingAddress: ShippingAddress;
}

export interface CheckoutSessionData {
  shippingAddress: {
    details: string;
    phone: string;
    city: string;
  };
}

export interface ApiCheckoutSessionResponse {
  status: string;
  session: {
    id?: string;
    url: string;
  };
}

export interface ReviewData {
  review: string;
  rating: number;
}

export interface AddressData {
  name: string;
  details: string;
  phone: string;
  city: string;
}

export interface ProductListParams {
  limit?: number;
  sort?: string;
  keyword?: string;
  brand?: string;
  priceGte?: number;
  priceLte?: number;
  categoryIn?: string;
  page?: number;
}

// Cart types
export interface ApiCartProduct {
  /** Cart-item document id. */
  _id: string;
  /** Quantity of this product in the cart. */
  count: number;
  price: number;
  product: {
    _id: string;
    title: string;
    slug: string;
    imageCover: string;
    price: number;
    priceAfterDiscount?: number;
    category?: { _id?: string; name: string; slug: string };
  };
}

export interface ApiCartResponse {
  status: string;
  numOfCartItems: number;
  cartId: string;
  data: {
    _id: string;
    cartOwner: string;
    products: ApiCartProduct[];
    createdAt: string;
    updatedAt: string;
    __v: number;
    totalCartPrice: number;
    totalAfterDiscount?: number;
    totalPriceAfterDiscount?: number;
  };
}

export interface ApiCartItemResponse {
  status: string;
  message: string;
  numOfCartItems: number;
  cartId?: string;
  data: {
    _id: string;
    cartOwner: string;
    products: ApiCartProduct[];
    createdAt: string;
    updatedAt: string;
    __v: number;
    totalCartPrice: number;
    totalAfterDiscount?: number;
    totalPriceAfterDiscount?: number;
  };
}

// Wishlist types
export interface ApiWishlistResponse {
  status: string;
  count: number;
  data: ApiProduct[];
}

export interface ApiWishlistItemResponse {
  status: string;
  message: string;
  data: string[];
}

// Order types
export interface ApiOrderItem {
  product: {
    _id: string;
    title: string;
    slug: string;
    imageCover: string;
    price: number;
    priceAfterDiscount?: number;
  };
  count: number;
  quantity?: number;
  price: number;
}

export interface ApiOrder {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  cartItems: ApiOrderItem[];
  shippingAddress: {
    details: string;
    phone: string;
    city: string;
  };
  paymentMethodType: "cash" | "card";
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface ApiOrdersResponse {
  status: string;
  results: number;
  metadata: ApiPaginationMetadata;
  data: ApiOrder[];
}

/** GET /orders/user/:userId returns the user's orders as a plain array. */
export type ApiUserOrdersResponse = ApiOrder[];

export interface ApiOrderResponse {
  status: string;
  data: ApiOrder;
}

// Address types
export interface ApiAddress {
  _id: string;
  user: string;
  name: string;
  details: string;
  phone: string;
  city: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface ApiAddressesResponse {
  status: string;
  results: number;
  data: ApiAddress[];
}

export interface ApiAddressResponse {
  status: string;
  data: ApiAddress;
}

/** POST /addresses returns the updated address list. */
export interface ApiAddressAddResponse {
  status: string;
  message: string;
  data: ApiAddress[];
}

// User profile type
export interface ApiUserProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}
