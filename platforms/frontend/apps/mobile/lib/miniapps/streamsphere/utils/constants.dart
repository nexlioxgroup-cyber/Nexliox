class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.streamsphere.com';
  static const String videosEndpoint = '/videos';
  static const String usersEndpoint = '/users';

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
  static const int maxBioLength = 160;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#FF0000'; // YouTube red
  static const String secondaryColor = '#282828';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';

  // Assets
  static const String logoPath = 'assets/images/streamsphere_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'StreamSphere';
  static const String defaultUsername = 'user';
  static const String defaultBio = 'No bio available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
