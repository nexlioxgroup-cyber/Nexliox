import 'package:flutter/material.dart';

import 'app_routes.dart';

class NavigationHelper {
  // Navigation methods using named routes
  static void goToHome(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.home);
  }

  static void goToQuestionDetail(BuildContext context, String questionId) {
    Navigator.pushNamed(context, AppRoutes.questionDetail,
        arguments: questionId);
  }

  static void goToAskQuestion(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.askQuestion);
  }

  static void goToProfile(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.profile);
  }

  static void goToSearch(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.search);
  }

  static void goToNotifications(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.notifications);
  }

  static void goToMessages(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.messages);
  }

  static void goToSettings(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.settings);
  }

  static void goToLogin(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.login);
  }

  static void goToRegister(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.register);
  }

  static void goToEditProfile(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.editProfile);
  }

  static void goToAnswers(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.answers);
  }

  static void goToFollowing(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.following);
  }

  static void goToFollowers(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.followers);
  }

  static void goToTopics(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.topics);
  }

  static void goToTopicDetail(BuildContext context, String topicId) {
    Navigator.pushNamed(context, AppRoutes.topicDetail, arguments: topicId);
  }

  static void goToEditQuestion(BuildContext context, String questionId) {
    Navigator.pushNamed(context, AppRoutes.editQuestion, arguments: questionId);
  }

  static void goToAnswerQuestion(BuildContext context, String questionId) {
    Navigator.pushNamed(context, AppRoutes.answerQuestion,
        arguments: questionId);
  }

  static void goToBookmarks(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.bookmarks);
  }

  static void goToContent(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.content);
  }

  // Push navigation (with back stack) using MaterialPageRoute
  static Future<void> pushWithBuilder(
    BuildContext context,
    WidgetBuilder builder,
    String routeName,
  ) async {
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: builder,
      ),
    );
  }

  // Pop navigation
  static void goBack(BuildContext context) {
    Navigator.pop(context);
  }

  // Conditional navigation
  static void goToHomeIfNotCurrent(BuildContext context) {
    if (ModalRoute.of(context)?.settings.name != AppRoutes.home) {
      Navigator.pushReplacementNamed(context, AppRoutes.home);
    }
  }

  // Navigate with arguments
  static void navigateWithArguments(
    BuildContext context,
    String routeName,
    Object? arguments,
  ) {
    Navigator.pushNamed(context, routeName, arguments: arguments);
  }

  // Replace current route
  static void replaceWithRoute(BuildContext context, String routeName) {
    Navigator.pushReplacementNamed(context, routeName);
  }
}
