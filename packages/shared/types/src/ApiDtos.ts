/**
 * Standardized API Response DTOs
 * 
 * These types ensure consistent response formats across all services
 * Both successful and error responses follow this structure
 */

/**
 * Success response wrapper
 * All successful API responses should follow this structure
 */
export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: ResponseMetadata;
}

/**
 * Error response wrapper
 * All error responses should follow this structure
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable error message
    details?: Record<string, any>;  // Additional error context
    timestamp: string;      // ISO 8601 timestamp
  };
  meta?: ResponseMetadata;
}

/**
 * Union type for any API response
 */
export type ApiResponseType<T> = ApiResponse<T> | ErrorResponse;

/**
 * Response metadata included in all responses
 */
export interface ResponseMetadata {
  requestId?: string;        // Unique request ID for tracking
  timestamp: string;        // Response timestamp (ISO 8601)
  version: string;          // API version (e.g., '1.0')
  path?: string;            // Request path
  method?: string;          // HTTP method
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  pagination: PaginationMetadata;
  meta?: ResponseMetadata;
}

/**
 * Pagination metadata
 */
export interface PaginationMetadata {
  page: number;            // Current page (1-indexed)
  pageSize: number;        // Items per page
  total: number;           // Total items count
  totalPages: number;      // Total pages
  hasNextPage: boolean;    // Whether there's a next page
  hasPreviousPage: boolean; // Whether there's a previous page
}

// ============================================================================
// AUTHENTICATION DTOs
// ============================================================================

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;       // Seconds until expiration
  tokenType: 'Bearer';
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: UserProfile;
  tokens: AuthToken;
  mfaRequired?: boolean;    // If true, user must complete MFA
  mfaToken?: string;        // Temporary token for MFA flow
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;    // ISO 8601 format
  termsAccepted: boolean;
}

export interface SignupResponse {
  user: UserProfile;
  tokens: AuthToken;
  emailVerificationRequired: boolean;
  verificationToken?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  tokens: AuthToken;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetTokenSent: boolean;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MFASetupRequest {
  method: 'sms' | 'email' | 'authenticator';
  phoneNumber?: string;     // Required for SMS method
}

export interface MFASetupResponse {
  secret?: string;          // For authenticator apps
  qrCode?: string;          // For authenticator apps
  backupCodes?: string[];   // Backup codes
}

export interface MFAVerifyRequest {
  code: string;
  token: string;            // Temporary token from login
}

export interface MFAVerifyResponse {
  user: UserProfile;
  tokens: AuthToken;
}

// ============================================================================
// USER PROFILE DTOs
// ============================================================================

export interface UserProfile {
  // Core identification
  id: string;
  userId: string;
  handle: string;
  displayName: string;
  
  // Contact information
  email: string;
  phone?: string;
  
  // Profile content
  bio?: string;
  avatar?: string;          // Avatar URL
  coverImage?: string;      // Cover image URL
  location?: string;
  website?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  
  // Privacy and preferences
  privacyFlags?: {
    searchVisibility?: boolean;
    profileVisibility?: 'public' | 'followers_only' | 'private';
    contactVisibility?: 'public' | 'followers_only' | 'private';
  };
  preferences?: {
    language?: string;
    timezone?: string;
    notificationSettings?: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    theme?: 'light' | 'dark';
  };
  
  // Status and verification
  verified: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
  isVerified: boolean;
  
  // Social metrics
  followersCount: number;
  followingCount: number;
  postsCount: number;
  reputationScore?: number;
  
  // Relationship status (for current user context)
  isFollowing: boolean;
  isFollowedBy: boolean;
  
  // KYC and compliance
  kycLevel?: number; // 0 = no KYC, 1 = basic, 2 = full KYC
  kycStatus?: {
    level: 'level_1' | 'level_2' | 'level_3';
    submittedAt?: string;
    approvedAt?: string;
    rejectedAt?: string;
    rejectionReason?: string;
  };
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  roles: UserRole[];
  permissions: string[];
  metadata?: Record<string, any>;
}

export type UserRole = 'admin' | 'moderator' | 'creator' | 'user';

export interface UpdateProfileRequest {
  displayName?: string;
  bio?: string;
  avatar?: string;
  coverImage?: string;
  location?: string;
  website?: string;
  dateOfBirth?: string;
  gender?: string;
  privacyFlags?: Partial<UserProfile['privacyFlags']>;
  preferences?: Partial<UserProfile['preferences']>;
}

export interface UpdateProfileResponse {
  user: UserProfile;
}

export interface GetProfileResponse {
  user: UserProfile;
  stats?: {
    followers: number;
    following: number;
    posts: number;
    videos: number;
  };
}

// ============================================================================
// SOCIAL FEED DTOs
// ============================================================================

export interface CreatePostRequest {
  content: string;
  mediaUrls?: string[];    // URLs of attached images/videos
  tags?: string[];
  visibility: 'public' | 'followers' | 'private';
  allowComments?: boolean;
  allowLikes?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  author: UserProfile;
  content: string;
  media?: Media[];
  tags?: string[];
  visibility: string;
  likes: number;
  comments: number;
  shares: number;
  liked: boolean;           // Whether current user liked
  bookmarked: boolean;      // Whether current user bookmarked
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface Media {
  id: string;
  type: 'image' | 'video' | 'gif';
  url: string;
  thumbnail?: string;
  duration?: number;        // For videos
  width?: number;
  height?: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  author: UserProfile;
  content: string;
  likes: number;
  replies: number;
  liked: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface CreateCommentRequest {
  postId: string;
  content: string;
  parentCommentId?: string; // For nested comments
}

export interface FeedResponse extends PaginatedResponse<Post> {}

// ============================================================================
// VIDEO DTOs
// ============================================================================

export interface Video {
  id: string;
  userId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  duration: number;        // seconds
  views: number;
  likes: number;
  comments: number;
  shares: number;
  visibility: 'public' | 'unlisted' | 'private';
  status: 'processing' | 'ready' | 'failed';
  quality: string[];       // Available qualities: '1080p', '720p', etc.
  liked: boolean;
  saved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVideoRequest {
  title: string;
  description: string;
  visibility: 'public' | 'unlisted' | 'private';
  tags?: string[];
}

export interface VideoUploadResponse {
  videoId: string;
  uploadUrl: string;       // URL to upload file to
  uploadMethod: 'PUT' | 'POST';
  expiresIn: number;       // Seconds
  maxFileSize: number;     // Bytes
}

// ============================================================================
// E-COMMERCE DTOs
// ============================================================================

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  images: string[];
  price: number;
  originalPrice?: number;
  currency: string;        // e.g., 'USD', 'EUR'
  category: string;
  stock: number;
  rating: number;          // 0-5
  reviewCount: number;
  seller: {
    id: string;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;           // Price at time of adding
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet' | 'bank_transfer';
  last4?: string;
  expiryMonth?: number;
  expiryYear?: number;
}

// ============================================================================
// PAYMENT DTOs
// ============================================================================

export interface Transaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  description: string;
  reference?: string;      // Order ID, etc.
  metadata?: Record<string, any>;
  createdAt: string;
  completedAt?: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  transactions: Transaction[];
}

export interface CreateTransactionRequest {
  amount: number;
  currency: string;
  description: string;
  type: 'credit' | 'debit';
  reference?: string;
}

// ============================================================================
// SETTINGS & PRIVACY DTOs
// ============================================================================

export interface UserSettings {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  security: SecuritySettings;
  preferences: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  digestEmail: boolean;
  emailFrequency: 'instant' | 'daily' | 'weekly' | 'monthly';
  categories: {
    posts: boolean;
    messages: boolean;
    likes: boolean;
    comments: boolean;
    follows: boolean;
    mentions: boolean;
  };
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'private' | 'friends';
  allowMessages: 'everyone' | 'followers' | 'friends' | 'none';
  allowTagging: boolean;
  allowSearch: boolean;
  dataSharing: boolean;
  analyticsOptIn: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  twoFactorMethod: 'sms' | 'email' | 'authenticator';
  backupCodesGenerated: boolean;
  loginAlerts: boolean;
  sessionTimeout: number;   // minutes
  deviceManagement: DeviceInfo[];
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'mobile' | 'desktop' | 'tablet';
  os: string;
  browser: string;
  lastActive: string;
}

// ============================================================================
// ERROR CODES & MESSAGES
// ============================================================================

export const ErrorCodes = {
  // Authentication
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  MFA_REQUIRED: 'MFA_REQUIRED',

  // Authorization
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Resource
  NOT_FOUND: 'NOT_FOUND',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',

  // Server
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  BAD_GATEWAY: 'BAD_GATEWAY',

  // Business Logic
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  INVALID_OPERATION: 'INVALID_OPERATION',
  OPERATION_FAILED: 'OPERATION_FAILED',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

/**
 * Helper function to create success response
 */
export function createSuccessResponse<T>(
  data: T,
  meta?: Partial<ResponseMetadata>
): ApiResponse<T> {
  return {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      version: '1.0',
      ...meta
    }
  };
}

/**
 * Helper function to create error response
 */
export function createErrorResponse(
  code: ErrorCode,
  message: string,
  details?: Record<string, any>,
  meta?: Partial<ResponseMetadata>
): ErrorResponse {
  return {
    success: false,
    error: {
      code,
      message,
      details,
      timestamp: new Date().toISOString()
    },
    meta: {
      timestamp: new Date().toISOString(),
      version: '1.0',
      ...meta
    }
  };
}

/**
 * Helper function to create paginated response
 */
export function createPaginatedResponse<T>(
  data: T[],
  pagination: PaginationMetadata,
  meta?: Partial<ResponseMetadata>
): PaginatedResponse<T> {
  return {
    success: true,
    data,
    pagination,
    meta: {
      timestamp: new Date().toISOString(),
      version: '1.0',
      ...meta
    }
  };
}
