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

  static void goToUserProfile(BuildContext context, String userId) {
    Navigator.pushNamed(context, AppRoutes.userProfile, arguments: userId);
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

  static void goToConnections(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.connections);
  }

  static void goToNetwork(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.network);
  }

  static void goToJobs(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.jobs);
  }

  static void goToJobDetail(BuildContext context, String jobId) {
    Navigator.pushNamed(context, AppRoutes.jobDetail, arguments: jobId);
  }

  static void goToCompany(BuildContext context, String companyId) {
    Navigator.pushNamed(context, AppRoutes.company, arguments: companyId);
  }

  static void goToAddExperience(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.addExperience);
  }

  static void goToAddEducation(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.addEducation);
  }

  static void goToMyPosts(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.myPosts);
  }

  static void goToCreatePost(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.createPost);
  }

  static void goToPostDetail(BuildContext context, String postId) {
    Navigator.pushNamed(context, AppRoutes.postDetail, arguments: postId);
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
