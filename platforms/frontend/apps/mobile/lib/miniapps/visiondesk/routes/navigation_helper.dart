import 'package:flutter/material.dart';

import 'app_routes.dart';

class NavigationHelper {
  // Navigation methods using named routes
  static void goToHome(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.home);
  }

  static void goToDashboard(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.dashboard);
  }

  static void goToAnalytics(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.analytics);
  }

  static void goToVideoAnalytics(BuildContext context, String videoId) {
    Navigator.pushNamed(context, AppRoutes.videoAnalytics, arguments: videoId);
  }

  static void goToRevenue(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.revenue);
  }

  static void goToAudience(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.audience);
  }

  static void goToEngagement(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.engagement);
  }

  static void goToContentPerformance(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.contentPerformance);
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

  static void goToReports(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.reports);
  }

  static void goToExportData(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.exportData);
  }

  static void goToFilters(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.filters);
  }

  static void goToCustomDashboard(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.customDashboard);
  }

  static void goToAlerts(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.alerts);
  }

  static void goToBenchmarking(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.benchmarking);
  }

  static void goToCompetitors(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.competitors);
  }

  static void goToGoals(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.goals);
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
