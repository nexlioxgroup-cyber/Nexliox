class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.nexmart.com';
  static const String productsEndpoint = '/products';
  static const String cartEndpoint = '/cart';
  static const String ordersEndpoint = '/orders';
  static const String usersEndpoint = '/users';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;
  static const double productImageHeight = 200.0;
  static const double productCardHeight = 300.0;

  // Validation
  static const int maxProductNameLength = 100;
  static const int maxProductDescriptionLength = 500;
  static const int maxUsernameLength = 15;
  static const int maxAddressLength = 200;
  static const int maxCardNumberLength = 19; // Including spaces

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#FF9500'; // Amazon orange
  static const String secondaryColor = '#232F3E';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';
  static const String successColor = '#4CAF50';
  static const String warningColor = '#FFC107';

  // Assets
  static const String logoPath = 'assets/images/nexmart_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'NexMart';
  static const String defaultUsername = 'user';
  static const String defaultProductName = 'Product Name';
  static const String defaultProductDescription = 'No description available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
