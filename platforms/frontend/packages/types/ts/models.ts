// Shared models for all miniapps across web and mobile

export interface User {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
  bio?: string;
  followersCount: number;
  followingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  hashtags: string[];
  createdAt: string;
  updatedAt: string;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  repliesCount: number;
  createdAt: string;
  updatedAt: string;
  isLiked: boolean;
  parentId?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  isRead: boolean;
  isDelivered: boolean;
  isMedia: boolean;
  createdAt: string;
  updatedAt: string;
  parentId?: string;
  isDeleted: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  currency: string;
  category: string;
  subcategory: string;
  images: string[];
  mainImage: string;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  inStock: boolean;
  isFeatured: boolean;
  isOnSale: boolean;
  brand: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar?: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  specifications?: string;
  warrantyInfo?: string;
  shippingInfo?: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  videoUrl: string;
  thumbnailUrl: string;
  previewUrl?: string;
  duration: number; // in seconds
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  category: string;
  tags: string[];
  privacy: 'public' | 'private' | 'unlisted';
  license: string;
  language: string;
  createdAt: string;
  updatedAt: string;
  isLive: boolean;
  isPremiere: boolean;
  isSubscribed: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'like' | 'comment' | 'follow' | 'message' | 'mention' | 'system';
  actionUrl?: string;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  targetId?: string; // ID of the target item (post, comment, etc.)
  targetType?: 'post' | 'comment' | 'user';
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  additionalData?: Record<string, any>;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  iconUrl?: string;
  itemCount: number; // Number of items in this category
  parentId: string; // For hierarchical categories
  level: number; // Level in the hierarchy (0 for top-level)
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, any>;
}

