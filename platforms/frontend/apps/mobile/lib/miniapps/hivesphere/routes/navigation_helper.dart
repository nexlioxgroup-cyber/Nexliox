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

  static void goToCommunityDetail(BuildContext context, String communityId) {
    Navigator.pushNamed(context, AppRoutes.communityDetail,
        arguments: communityId);
  }

  static void goToCreatePost(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.createPost);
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

  static void goToCommunities(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.communities);
  }

  static void goToTrending(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.trending);
  }

  static void goToFollowing(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.following);
  }

  static void goToFollowers(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.followers);
  }

  static void goToSavedPosts(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.savedPosts);
  }

  static void goToUserPosts(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.userPosts);
  }

  static void goToExplore(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.explore);
  }

  static void goToPostDetail(BuildContext context, String postId) {
    Navigator.pushNamed(context, AppRoutes.postDetail, arguments: postId);
  }

  static void goToCreateCommunity(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.createCommunity);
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
