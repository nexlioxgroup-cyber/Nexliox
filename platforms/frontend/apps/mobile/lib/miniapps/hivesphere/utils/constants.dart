class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.hivesphere.com';
  static const String communitiesEndpoint = '/communities';
  static const String postsEndpoint = '/posts';
  static const String usersEndpoint = '/users';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxCommunityNameLength = 50;
  static const int maxCommunityDescriptionLength = 200;
  static const int maxPostTitleLength = 100;
  static const int maxPostContentLength = 1000;
  static const int maxUsernameLength = 15;
  static const int maxBioLength = 160;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#4FC3F7'; // Reddit orange-blue
  static const String secondaryColor = '#333333';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';

  // Assets
  static const String logoPath = 'assets/images/hivesphere_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'HiveSphere';
  static const String defaultUsername = 'user';
  static const String defaultBio = 'No bio available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
