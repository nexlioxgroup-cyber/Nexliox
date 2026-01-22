/**
 * API endpoint constants for the Nexliox application.
 * This ensures consistency and reduces typos.
 */
export const ApiEndpoints = {
  // Authentication
  login: '/auth/login',
  register: '/auth/register',
  refreshToken: '/auth/refresh',
  logout: '/auth/logout',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  verifyEmail: '/auth/verify-email',
  me: '/auth/me',

  // User Profile
  userProfile: (userId: string) => `/users/${userId}`,
  updateUserProfile: '/users/me',
  changePassword: '/users/me/password',
  userSearch: '/users/search',

  // Social Feed
  feed: '/feed',
  posts: '/posts',
  post: (postId: string) => `/posts/${postId}`,
  postComments: (postId: string) => `/posts/${postId}/comments`,
  postLike: (postId: string) => `/posts/${postId}/like`,

  // Community (HiveSphere)
  communities: '/communities',
  community: (communityId: string) => `/communities/${communityId}`,
  communityPosts: (communityId: string) => `/communities/${communityId}/posts`,
  communityJoin: (communityId: string) => `/communities/${communityId}/join`,

  // E-commerce (NexMart)
  products: '/products',
  product: (productId: string) => `/products/${productId}`,
  categories: '/products/categories',
  cart: '/cart',
  orders: '/orders',
  order: (orderId: string) => `/orders/${orderId}`,

  // Job Search
  jobs: '/jobs',
  job: (jobId: string) => `/jobs/${jobId}`,
  jobApplications: '/jobs/applications',

  // Knowledge QA
  questions: '/questions',
  question: (questionId: string) => `/questions/${questionId}`,
  questionAnswers: (questionId: string) => `/questions/${questionId}/answers`,

  // Video Service
  videos: '/videos',
  video: (videoId: string) => `/videos/${videoId}`,
  videoUpload: '/videos/upload',

  // Notifications
  notifications: '/notifications',
  markNotificationsRead: '/notifications/read',

  // File Upload
  upload: '/upload',
};
