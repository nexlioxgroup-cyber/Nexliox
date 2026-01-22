class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.pixora.com';
  static const String postsEndpoint = '/posts';
  static const String photosEndpoint = '/photos';
  static const String usersEndpoint = '/users';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxPostTitleLength = 100;
  static const int maxPostDescriptionLength = 500;
  static const int maxUsernameLength = 15;
  static const int maxBioLength = 160;
  static const int maxCaptionLength = 2200;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#405DE6'; // Instagram gradient start
  static const String secondaryColor = '#5851DB';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';
  static const String successColor = '#4CAF50';

  // Assets
  static const String logoPath = 'assets/images/pixora_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'Pixora';
  static const String defaultUsername = 'user';
  static const String defaultCaption = 'No caption available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
