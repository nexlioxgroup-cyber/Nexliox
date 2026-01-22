class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.pinglo.com';
  static const String messagesEndpoint = '/messages';
  static const String conversationsEndpoint = '/conversations';
  static const String usersEndpoint = '/users';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxMessageLength = 1000;
  static const int maxUsernameLength = 15;
  static const int maxBioLength = 160;
  static const int maxGroupNameLength = 50;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#075E54'; // WhatsApp green
  static const String secondaryColor = '#128C7E';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';
  static const String successColor = '#4CAF50';
  static const String messageReceivedColor = '#DCF8C6';
  static const String messageSentColor = '#FFFFFF';

  // Assets
  static const String logoPath = 'assets/images/pinglo_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'Pinglo';
  static const String defaultUsername = 'user';
  static const String defaultMessage = 'No message available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
