import 'package:flutter/material.dart';

import 'app_routes.dart';

class NavigationHelper {
  // Navigation methods using named routes
  static void goToHome(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.home);
  }

  static void goToProfile(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.profile);
  }

  static void goToTweetDetail(BuildContext context, String tweetId) {
    Navigator.pushNamed(context, AppRoutes.tweetDetail, arguments: tweetId);
  }

  static void goToCreateTweet(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.createTweet);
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

  static void goToBookmarks(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.bookmarks);
  }

  static void goToExplore(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.explore);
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

  static void goToFollowers(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.followers);
  }

  static void goToFollowing(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.following);
  }

  static void goToLikedTweets(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.likedTweets);
  }

  static void goToMedia(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.media);
  }

  static void goToLists(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.lists);
  }

  static void goToMoments(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.moments);
  }

  static void goToTopics(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.topics);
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
