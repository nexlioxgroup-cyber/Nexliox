import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../presentation/screens/auth/login_screen.dart';
import '../../presentation/screens/auth/register_screen.dart';
import '../../presentation/screens/auth/forgot_password_screen.dart';
import '../../presentation/screens/home/home_screen.dart';
import '../../presentation/screens/profile/profile_screen.dart';
import '../../presentation/screens/social/feed_screen.dart';
import '../../presentation/screens/social/post_detail_screen.dart';
import '../../presentation/screens/social/create_post_screen.dart';
import '../../presentation/screens/search/search_screen.dart';
import '../../presentation/screens/chat/chat_list_screen.dart';
import '../../presentation/screens/chat/chat_screen.dart';
import '../../presentation/screens/notification/notification_screen.dart';
import '../../presentation/screens/settings/settings_screen.dart';
import '../../presentation/screens/content/content_creation_screen.dart';
import '../../presentation/screens/content/content_detail_screen.dart';
import '../../presentation/screens/ecommerce/product_list_screen.dart';
import '../../presentation/screens/ecommerce/product_detail_screen.dart';
import '../../presentation/screens/ecommerce/cart_screen.dart';
import '../../presentation/screens/ecommerce/checkout_screen.dart';
import '../../presentation/screens/events/event_list_screen.dart';
import '../../presentation/screens/video/video_player_screen.dart';

class AppRouter {
  static GoRouter get router {
    return GoRouter(
      initialLocation: AppRoutes.home,
      debugLogDiagnostics: true,
      routes: [
        // Auth routes
        GoRoute(
          path: AppRoutes.login,
          name: AppRoutes.login,
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(
          path: AppRoutes.register,
          name: AppRoutes.register,
          builder: (context, state) => const RegisterScreen(),
        ),
        GoRoute(
          path: AppRoutes.forgotPassword,
          name: AppRoutes.forgotPassword,
          builder: (context, state) => const ForgotPasswordScreen(),
        ),

        // Main routes
        GoRoute(
          path: AppRoutes.home,
          name: AppRoutes.home,
          builder: (context, state) => const HomeScreen(),
        ),
        GoRoute(
          path: AppRoutes.profile,
          name: AppRoutes.profile,
          builder: (context, state) => const ProfileScreen(),
        ),

        // Social routes
        GoRoute(
          path: AppRoutes.feed,
          name: AppRoutes.feed,
          builder: (context, state) => const FeedScreen(),
        ),
        GoRoute(
          path: AppRoutes.postDetail,
          name: AppRoutes.postDetail,
          builder: (context, state) => PostDetailScreen(
            postId: state.pathParameters['postId']!,
          ),
        ),
        GoRoute(
          path: AppRoutes.createPost,
          name: AppRoutes.createPost,
          builder: (context, state) => const CreatePostScreen(),
        ),

        // Search routes
        GoRoute(
          path: AppRoutes.search,
          name: AppRoutes.search,
          builder: (context, state) => const SearchScreen(),
        ),

        // Chat routes
        GoRoute(
          path: AppRoutes.chatList,
          name: AppRoutes.chatList,
          builder: (context, state) => const ChatListScreen(),
        ),
        GoRoute(
          path: AppRoutes.chat,
          name: AppRoutes.chat,
          builder: (context, state) => ChatScreen(
            userId: state.pathParameters['userId']!,
            userName: state.extra as String? ?? '',
          ),
        ),

        // Notification routes
        GoRoute(
          path: AppRoutes.notifications,
          name: AppRoutes.notifications,
          builder: (context, state) => const NotificationScreen(),
        ),

        // Settings routes
        GoRoute(
          path: AppRoutes.settings,
          name: AppRoutes.settings,
          builder: (context, state) => const SettingsScreen(),
        ),

        // Content routes
        GoRoute(
          path: AppRoutes.contentCreation,
          name: AppRoutes.contentCreation,
          builder: (context, state) => const ContentCreationScreen(),
        ),
        GoRoute(
          path: AppRoutes.contentDetail,
          name: AppRoutes.contentDetail,
          builder: (context, state) => ContentDetailScreen(
            contentId: state.pathParameters['contentId']!,
          ),
        ),

        // E-commerce routes
        GoRoute(
          path: AppRoutes.productList,
          name: AppRoutes.productList,
          builder: (context, state) => const ProductListScreen(),
        ),
        GoRoute(
          path: AppRoutes.productDetail,
          name: AppRoutes.productDetail,
          builder: (context, state) => ProductDetailScreen(
            productId: state.pathParameters['productId']!,
          ),
        ),
        GoRoute(
          path: AppRoutes.cart,
          name: AppRoutes.cart,
          builder: (context, state) => const CartScreen(),
        ),
        GoRoute(
          path: AppRoutes.checkout,
          name: AppRoutes.checkout,
          builder: (context, state) => const CheckoutScreen(),
        ),

        // Events routes
        GoRoute(
          path: AppRoutes.eventList,
          name: AppRoutes.eventList,
          builder: (context, state) => const EventListScreen(),
        ),

        // Video routes
        GoRoute(
          path: AppRoutes.videoPlayer,
          name: AppRoutes.videoPlayer,
          builder: (context, state) => VideoPlayerScreen(
            videoId: state.pathParameters['videoId']!,
          ),
        ),
      ],
      redirect: (BuildContext context, GoRouterState state) {
        // Add authentication checks here if needed
        // Example:
        // final authState = context.read<AuthCubit>().state;
        // final isProtectedRoute = _protectedRoutes.contains(state.location);
        // if (isProtectedRoute && !authState.isAuthenticated) {
        //   return AppRoutes.login;
        // }
        return null;
      },
    );
  }
}

class AppRoutes {
  // Auth routes
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';

  // Main routes
  static const String home = '/';
  static const String profile = '/profile';

  // Social routes
  static const String feed = '/feed';
  static const String postDetail = '/post/:postId';
  static const String createPost = '/create-post';

  // Search routes
  static const String search = '/search';

  // Chat routes
  static const String chatList = '/chats';
  static const String chat = '/chat/:userId';

  // Notification routes
  static const String notifications = '/notifications';

  // Settings routes
  static const String settings = '/settings';

  // Content routes
  static const String contentCreation = '/content-create';
  static const String contentDetail = '/content/:contentId';

  // E-commerce routes
  static const String productList = '/products';
  static const String productDetail = '/product/:productId';
  static const String cart = '/cart';
  static const String checkout = '/checkout';

  // Events routes
  static const String eventList = '/events';

  // Video routes
  static const String videoPlayer = '/video/:videoId';
}

// Navigation helper class
class NavigationHelper {
  static BuildContext? _context;

  static void setContext(BuildContext context) {
    _context = context;
  }

  static void goToHome() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.home);
    }
  }

  static void goToLogin() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.login);
    }
  }

  static void goToRegister() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.register);
    }
  }

  static void goToProfile() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.profile);
    }
  }

  static void goToFeed() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.feed);
    }
  }

  static void goToChat(String userId, String userName) {
    if (_context != null) {
      GoRouter.of(_context!).goNamed(
        AppRoutes.chat,
        pathParameters: {'userId': userId},
        extra: userName,
      );
    }
  }

  static void goToNotifications() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.notifications);
    }
  }

  static void goToSettings() {
    if (_context != null) {
      GoRouter.of(_context!).go(AppRoutes.settings);
    }
  }

  static void goToContentDetail(String contentId) {
    if (_context != null) {
      GoRouter.of(_context!).goNamed(
        AppRoutes.contentDetail,
        pathParameters: {'contentId': contentId},
      );
    }
  }

  static void goToProductDetail(String productId) {
    if (_context != null) {
      GoRouter.of(_context!).goNamed(
        AppRoutes.productDetail,
        pathParameters: {'productId': productId},
      );
    }
  }

  static void goToVideoPlayer(String videoId) {
    if (_context != null) {
      GoRouter.of(_context!).goNamed(
        AppRoutes.videoPlayer,
        pathParameters: {'videoId': videoId},
      );
    }
  }

  static void goBack() {
    if (_context != null) {
      Navigator.of(_context!).pop();
    }
  }

  static void goBackUntilRoot() {
    if (_context != null) {
      Navigator.of(_context!).popUntil((route) => route.isFirst);
    }
  }

  static void goWithReplacement(String route) {
    if (_context != null) {
      GoRouter.of(_context!).go(route, extra: {'replace': true});
    }
  }

  static void goWithArgs(String route, dynamic args) {
    if (_context != null) {
      GoRouter.of(_context!).go(route, extra: args);
    }
  }
}
