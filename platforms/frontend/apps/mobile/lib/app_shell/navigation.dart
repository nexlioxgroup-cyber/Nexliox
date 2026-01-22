// Navigation manager for the Mobile Super App shell
import 'package:flutter/material.dart';
import 'package:nexliox_mobile/miniapps/hivesphere/screens/home_screen.dart';
import 'package:nexliox_mobile/miniapps/hivesphere/screens/popular_screen.dart';
import 'package:nexliox_mobile/miniapps/hivesphere/screens/all_screen.dart';
import 'package:nexliox_mobile/miniapps/hivesphere/screens/explore_screen.dart';
import 'package:nexliox_mobile/miniapps/nexmart/screens/add_to_cart_screen.dart';

class AppNavigation {
  static void navigateToMiniApp(BuildContext context, String miniAppName) {
    // Navigation logic for mini-apps would go here
    switch (miniAppName) {
      case 'quickcast':
        // Navigate to QuickCast
        break;
      case 'questora':
        // Navigate to Questora
        break;
      case 'prolink':
        // Navigate to ProLink
        break;
      case 'streamsphere':
        // Navigate to StreamSphere
        break;
      case 'visiondesk':
        // Navigate to VisionDesk
        break;
      case 'pixora':
        // Navigate to Pixora
        break;
      case 'pinglo':
        // Navigate to Pinglo
        break;
      case 'nexmart':
        Navigator.push(
          context,
          MaterialPageRoute(
              builder: (context) => const NexMartAddToCartScreen()),
        );
        break;
      case 'hivesphere':
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const HiveSphereHomeScreen()),
        );
        break;
      default:
        // Handle unknown mini-app
        break;
    }
  }

  static void navigateToHiveSphereScreen(
      BuildContext context, String screenName) {
    switch (screenName) {
      case 'home':
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const HiveSphereHomeScreen()),
        );
        break;
      case 'popular':
        Navigator.push(
          context,
          MaterialPageRoute(
              builder: (context) => const HiveSpherePopularScreen()),
        );
        break;
      case 'all':
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const HiveSphereAllScreen()),
        );
        break;
      case 'explore':
        Navigator.push(
          context,
          MaterialPageRoute(
              builder: (context) => const HiveSphereExploreScreen()),
        );
        break;
      default:
        Navigator.push(
          context,
          MaterialPageRoute(builder: (context) => const HiveSphereHomeScreen()),
        );
        break;
    }
  }

  static void navigateToNexMartScreen(BuildContext context, String screenName) {
    switch (screenName) {
      case 'add_to_cart':
        Navigator.push(
          context,
          MaterialPageRoute(
              builder: (context) => const NexMartAddToCartScreen()),
        );
        break;
      default:
        Navigator.push(
          context,
          MaterialPageRoute(
              builder: (context) => const NexMartAddToCartScreen()),
        );
        break;
    }
  }
}
