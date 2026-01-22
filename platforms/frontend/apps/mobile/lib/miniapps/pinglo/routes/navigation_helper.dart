import 'package:flutter/material.dart';

import 'app_routes.dart';

class NavigationHelper {
  // Navigation methods using named routes
  static void goToHome(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.home);
  }

  static void goToChat(BuildContext context, String chatId) {
    Navigator.pushNamed(context, AppRoutes.chat, arguments: chatId);
  }

  static void goToProfile(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.profile);
  }

  static void goToContacts(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.contacts);
  }

  static void goToNewChat(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.newChat);
  }

  static void goToGroupChat(BuildContext context, String groupId) {
    Navigator.pushNamed(context, AppRoutes.groupChat, arguments: groupId);
  }

  static void goToGroupInfo(BuildContext context, String groupId) {
    Navigator.pushNamed(context, AppRoutes.groupInfo, arguments: groupId);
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

  static void goToStatus(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.status);
  }

  static void goToCalls(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.calls);
  }

  static void goToStarredMessages(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.starredMessages);
  }

  static void goToMedia(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.media);
  }

  static void goToDocuments(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.documents);
  }

  static void goToSearchInChat(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.searchInChat);
  }

  static void goToNotifications(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.notifications);
  }

  static void goToPrivacy(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.privacy);
  }

  static void goToSecurity(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.security);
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
