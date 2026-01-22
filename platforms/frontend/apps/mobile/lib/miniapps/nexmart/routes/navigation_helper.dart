import 'package:flutter/material.dart';

import 'app_routes.dart';

class NavigationHelper {
  // Navigation methods using named routes
  static void goToHome(BuildContext context) {
    Navigator.pushReplacementNamed(context, AppRoutes.home);
  }

  static void goToProductDetail(BuildContext context, String productId) {
    Navigator.pushNamed(context, AppRoutes.productDetail, arguments: productId);
  }

  static void goToCategory(BuildContext context, String categoryId) {
    Navigator.pushNamed(context, AppRoutes.category, arguments: categoryId);
  }

  static void goToSearch(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.search);
  }

  static void goToCart(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.cart);
  }

  static void goToCheckout(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.checkout);
  }

  static void goToOrders(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.orders);
  }

  static void goToOrderDetail(BuildContext context, String orderId) {
    Navigator.pushNamed(context, AppRoutes.orderDetail, arguments: orderId);
  }

  static void goToProfile(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.profile);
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

  static void goToWishlist(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.wishlist);
  }

  static void goToNotifications(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.notifications);
  }

  static void goToAddressBook(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.addressBook);
  }

  static void goToPaymentMethods(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.paymentMethods);
  }

  static void goToAddAddress(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.addAddress);
  }

  static void goToAddPaymentMethod(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.addPaymentMethod);
  }

  static void goToMyReviews(BuildContext context) {
    Navigator.pushNamed(context, AppRoutes.myReviews);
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
