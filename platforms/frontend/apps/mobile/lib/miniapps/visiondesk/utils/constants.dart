class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.visiondesk.com';
  static const String analyticsEndpoint = '/analytics';
  static const String videosEndpoint = '/videos';
  static const String revenueEndpoint = '/revenue';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxVideoTitleLength = 100;
  static const int maxVideoDescriptionLength = 500;
  static const int maxUsernameLength = 15;
  static const int maxReportTitleLength = 100;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#FF0000'; // YouTube red
  static const String secondaryColor = '#282828';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';
  static const String successColor = '#4CAF50';
  static const String warningColor = '#FFC107';

  // Assets
  static const String logoPath = 'assets/images/visiondesk_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'VisionDesk';
  static const String defaultUsername = 'user';
  static const String defaultReport = 'No report data available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
