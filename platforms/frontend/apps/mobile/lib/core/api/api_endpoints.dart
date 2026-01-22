class ApiEndpoints {
  // Base URLs
  static const String baseUrl = 'https://api.nexliox.com';
  static const String authBaseUrl = '$baseUrl/auth';
  static const String userBaseUrl = '$baseUrl/users';
  static const String contentBaseUrl = '$baseUrl/content';
  static const String socialBaseUrl = '$baseUrl/social';
  static const String notificationBaseUrl = '$baseUrl/notifications';
  static const String searchBaseUrl = '$baseUrl/search';
  static const String paymentBaseUrl = '$baseUrl/payments';
  static const String ecommerceBaseUrl = '$baseUrl/ecommerce';

  // Auth endpoints
  static const String login = '$authBaseUrl/login';
  static const String register = '$authBaseUrl/register';
  static const String logout = '$authBaseUrl/logout';
  static const String refresh = '$authBaseUrl/refresh';
  static const String verifyEmail = '$authBaseUrl/verify-email';
  static const String forgotPassword = '$authBaseUrl/forgot-password';
  static const String resetPassword = '$authBaseUrl/reset-password';

  // User endpoints
  static const String userProfile = '$userBaseUrl/profile';
  static const String updateUserProfile = '$userBaseUrl/profile';
  static const String userSettings = '$userBaseUrl/settings';
  static const String updateSettings = '$userBaseUrl/settings';
  static const String userPrivacy = '$userBaseUrl/privacy';
  static const String updatePrivacy = '$userBaseUrl/privacy';
  static const String userFriends = '$userBaseUrl/friends';
  static const String userFollowers = '$userBaseUrl/followers';
  static const String userFollowing = '$userBaseUrl/following';

  // Content endpoints
  static const String createContent = '$contentBaseUrl/create';
  static const String getContent = '$contentBaseUrl/';
  static const String updateContent = '$contentBaseUrl/';
  static const String deleteContent = '$contentBaseUrl/';
  static const String likeContent = '$contentBaseUrl/like';
  static const String commentContent = '$contentBaseUrl/comment';
  static const String shareContent = '$contentBaseUrl/share';

  // Social endpoints
  static const String getFeed = '$socialBaseUrl/feed';
  static const String getTimeline = '$socialBaseUrl/timeline';
  static const String followUser = '$socialBaseUrl/follow';
  static const String unfollowUser = '$socialBaseUrl/unfollow';
  static const String blockUser = '$socialBaseUrl/block';
  static const String unblockUser = '$socialBaseUrl/unblock';
  static const String reportUser = '$socialBaseUrl/report';
  static const String getStories = '$socialBaseUrl/stories';

  // Notification endpoints
  static const String getNotifications = '$notificationBaseUrl/list';
  static const String markAsRead = '$notificationBaseUrl/read';
  static const String markAllAsRead = '$notificationBaseUrl/read-all';
  static const String deleteNotification = '$notificationBaseUrl/';

  // Search endpoints
  static const String search = '$searchBaseUrl/query';
  static const String searchUsers = '$searchBaseUrl/users';
  static const String searchContent = '$searchBaseUrl/content';
  static const String searchTags = '$searchBaseUrl/tags';

  // Payment endpoints
  static const String createPayment = '$paymentBaseUrl/create';
  static const String getPaymentMethods = '$paymentBaseUrl/methods';
  static const String addPaymentMethod = '$paymentBaseUrl/methods/add';
  static const String removePaymentMethod = '$paymentBaseUrl/methods/remove';
  static const String getPaymentHistory = '$paymentBaseUrl/history';

  // E-commerce endpoints
  static const String getProducts = '$ecommerceBaseUrl/products';
  static const String getProduct = '$ecommerceBaseUrl/product/';
  static const String addToCart = '$ecommerceBaseUrl/cart/add';
  static const String removeFromCart = '$ecommerceBaseUrl/cart/remove';
  static const String getCart = '$ecommerceBaseUrl/cart';
  static const String createOrder = '$ecommerceBaseUrl/order/create';
  static const String getOrderHistory = '$ecommerceBaseUrl/orders';
  static const String getWishlist = '$ecommerceBaseUrl/wishlist';
  static const String addToWishlist = '$ecommerceBaseUrl/wishlist/add';
  static const String removeFromWishlist = '$ecommerceBaseUrl/wishlist/remove';
}
