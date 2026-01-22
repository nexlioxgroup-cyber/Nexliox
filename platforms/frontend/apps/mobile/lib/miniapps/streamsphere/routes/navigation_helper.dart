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

  static void goToVideoDetail(BuildContext context, String videoId) {
    Navigator.pushNamed(context, AppRoutes.videoDetail, arguments: videoId);
  }

  static void goToCreateVideo(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.createVideo);
  }

  static void goToSearch(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.search);
  }

  static void goToSubscriptions(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.subscriptions);
  }

  static void goToLibrary(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.library);
  }

  static void goToHistory(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.history);
  }

  static void goToLikedVideos(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.likedVideos);
  }

  static void goToWatchLater(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.watchLater);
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

  static void goToChannel(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.channel);
  }

  static void goToTrending(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.trending);
  }

  static void goToSubscriptionsPage(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.subscriptionsPage);
  }

  static void goToExplore(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.explore);
  }

  static void goToMyVideos(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.myVideos);
  }

  static void goToUpload(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.upload);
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
