class AppConstants {
  // API Endpoints
  static const String baseUrl = 'https://api.questora.com';
  static const String questionsEndpoint = '/questions';
  static const String answersEndpoint = '/answers';
  static const String usersEndpoint = '/users';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double borderRadius = 8.0;
  static const double avatarSize = 40.0;
  static const double smallAvatarSize = 32.0;

  // Validation
  static const int maxQuestionTitleLength = 150;
  static const int maxQuestionContentLength = 1000;
  static const int maxAnswerContentLength = 2000;
  static const int maxUsernameLength = 15;
  static const int maxBioLength = 160;
  static const int maxTagLength = 30;

  // Colors (as hex strings that can be parsed)
  static const String primaryColor = '#0077B5'; // Quora blue
  static const String secondaryColor = '#2E7D32'; // Green for upvotes
  static const String backgroundColor = '#FFFFFF';
  static const String cardColor = '#F7F9F9';
  static const String errorColor = '#E0245E';
  static const String successColor = '#4CAF50';
  static const String questionCardColor = '#FFFFFF';
  static const String answerCardColor = '#F8F9FA';

  // Assets
  static const String logoPath = 'assets/images/questora_logo.png';
  static const String defaultAvatarPath = 'assets/images/default_avatar.png';

  // Strings
  static const String appName = 'Questora';
  static const String defaultUsername = 'user';
  static const String defaultQuestion = 'No question available';
  static const String defaultAnswer = 'No answer available';

  // Dimensions
  static const double appBarHeight = 56.0;
  static const double bottomNavBarHeight = 60.0;
}
