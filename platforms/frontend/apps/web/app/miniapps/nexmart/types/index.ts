// NexMart Types

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  currency: string;
  imageUrl: string;
  images: string[];
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount?: number;
  isPrime: boolean;
  sellerId: string;
  sellerName?: string;
  categoryId: string;
  categoryName?: string;
  brandId?: string;
  brandName?: string;
  sku: string;
  tags: string[];
  attributes: ProductAttribute[];
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductAttribute {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  price?: number;
  imageUrl?: string;
  inStock: boolean;
  stockCount?: number;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  imageUrl: string;
  inStock: boolean;
  isPrime: boolean;
  selectedVariants?: { name: string; value: string }[];
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  savings: number;
  totalItems: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
  parentId?: string;
  productCount?: number;
  children?: Category[];
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sellerId: string;
  sellerName?: string;
  selectedVariants?: { name: string; value: string }[];
}

export interface ShippingAddress {
  id?: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: 'home' | 'work' | 'other';
  isDefault?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  tax: number;
  discount: number;
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: {
    type: string;
    last4?: string;
  };
  trackingNumber?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Seller {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  rating: number;
  productCount: number;
  followerCount?: number;
  location?: string;
  isVerified: boolean;
  joinedAt: string;
}

export interface Wishlist {
  id: string;
  userId: string;
  items: WishlistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  product?: Product;
  addedAt: string;
}

export interface Deal {
  id: string;
  title: string;
  description?: string;
  discountPercentage: number;
  imageUrl?: string;
  startTime: string;
  endTime: string;
  link: string;
  type: 'lightning' | 'daily' | 'clearance' | 'prime';
  products?: Product[];
}

export interface SearchFilters {
  query?: string;
  categories?: string[];
  brands?: string[];
  priceRange?: { min: number; max: number };
  rating?: number;
  primeOnly?: boolean;
  inStockOnly?: boolean;
  dealsOnly?: boolean;
  sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'bestselling';
}

export interface SearchResult {
  products: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  filters: {
    categories: { id: string; name: string; count: number }[];
    brands: { id: string; name: string; count: number }[];
    priceRange: { min: number; max: number };
  };
}

export interface PaymentMethod {
  id: string;
  userId: string;
  type: 'card' | 'wallet' | 'bank' | 'gift_card';
  name: string;
  last4?: string;
  expiryDate?: string;
  balance?: number;
  isDefault: boolean;
  createdAt: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: { min: number; max: number };
  isPrime: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number;
  usedCount: number;
}
