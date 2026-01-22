class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.prolink.com';
  static const String usersEndpoint = '/users';
  static const String connectionsEndpoint = '/connections';
  static const String jobsEndpoint = '/jobs';
  static const String companiesEndpoint = '/companies';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxUsernameLength = 15;
  static const int maxBioLength = 160;
  static const int maxJobTitleLength = 100;
  static const int maxCompanyNameLength = 100;
  static const int maxLocationLength = 50;
  static const int maxEducationInstitutionLength = 100;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#0077B5'; // LinkedIn blue
  static const String secondaryColor = '#333333';
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';

  // Assets
  static const String logoPath = 'assets/images/prolink_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'ProLink';
  static const String defaultUsername = 'user';
  static const String defaultBio = 'No bio available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
