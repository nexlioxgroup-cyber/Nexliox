import 'package:go_router/go_router.dart';

// QuickCast route imports
import '../screens/home_screen.dart';
import '../screens/profile_own_screen.dart';
import '../screens/tweet_detail_screen.dart';
import '../screens/compose_tweet_screen.dart';
import '../screens/explore_screen.dart';
import '../screens/notifications_screen.dart';
import '../screens/messages_screen.dart';
import '../screens/bookmarks_screen.dart';
import '../screens/login_screen.dart';
import '../screens/signup_screen.dart';
import '../screens/media_viewer_screen.dart';
import '../screens/lists_screen.dart';
import '../screens/topic_screen.dart';
import 'app_routes.dart';

class RouteGenerator {
  static GoRouter createRouter() {
    return GoRouter(
      initialLocation: AppRoutes.home,
      routes: [
        GoRoute(
          path: AppRoutes.home,
          name: 'home',
          builder: (context, state) => const QuickCastHomeScreen(),
        ),
        GoRoute(
          path: AppRoutes.profile,
          name: 'profile',
          builder: (context, state) => const QuickCastProfileOwnScreen(),
        ),
        GoRoute(
          path: AppRoutes.tweetDetail,
          name: 'tweet-detail',
          builder: (context, state) => const QuickCastTweetDetailScreen(),
        ),
        GoRoute(
          path: AppRoutes.createTweet,
          name: 'create-tweet',
          builder: (context, state) => const QuickCastComposeTweetScreen(),
        ),
        GoRoute(
          path: AppRoutes.explore,
          name: 'explore',
          builder: (context, state) => const QuickCastExploreScreen(),
        ),
        GoRoute(
          path: AppRoutes.notifications,
          name: 'notifications',
          builder: (context, state) => const QuickCastNotificationsScreen(),
        ),
        GoRoute(
          path: AppRoutes.messages,
          name: 'messages',
          builder: (context, state) => const QuickCastMessagesScreen(),
        ),
        GoRoute(
          path: AppRoutes.bookmarks,
          name: 'bookmarks',
          builder: (context, state) => const QuickCastBookmarksScreen(),
        ),
        GoRoute(
          path: AppRoutes.login,
          name: 'login',
          builder: (context, state) => const QuickCastLoginScreen(),
        ),
        GoRoute(
          path: AppRoutes.register,
          name: 'register',
          builder: (context, state) => const QuickCastSignupScreen(),
        ),
        GoRoute(
          path: AppRoutes.media,
          name: 'media',
          builder: (context, state) => const QuickCastMediaViewerScreen(),
        ),
        GoRoute(
          path: AppRoutes.lists,
          name: 'lists',
          builder: (context, state) => const QuickCastListsScreen(),
        ),
        GoRoute(
          path: AppRoutes.topics,
          name: 'topics',
          builder: (context, state) => const QuickCastTopicScreen(),
        ),
      ],
    );
  }
}
