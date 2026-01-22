import 'dart:io';

class AppConfig {
  // App metadata
  static const String appName = 'Nexliox';
  static const String packageName = 'com.nexliox.mobile';
  static const String version = '1.0.0';
  static const int buildNumber = 1;

  // API configuration
  static String get apiBaseUrl {
    if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000'; // Android emulator
    } else if (Platform.isIOS) {
      return 'http://localhost:3000'; // iOS simulator
    }
    return 'https://api.nexliox.com'; // Production
  }

  static const String apiVersion = 'v1';
  static const Duration apiTimeout = Duration(seconds: 30);

  // Feature flags
  static const bool enableBiometricAuth = true;
  static const bool enablePushNotifications = true;
  static const bool enableAnalytics = true;
  static const bool enableCrashlytics = true;
  static const bool enableDeepLinking = true;
  static const bool enableInAppPurchases = true;
  static const bool enableSocialLogin = true;
  static const bool enableOfflineMode = true;

  // Cache configuration
  static const Duration cacheExpiryShort = Duration(minutes: 5);
  static const Duration cacheExpiryMedium = Duration(hours: 1);
  static const Duration cacheExpiryLong = Duration(days: 7);

  // Image configuration
  static const int maxImageSize = 10 * 1024 * 1024; // 10MB
  static const int maxImageWidth = 1920;
  static const int maxImageHeight = 1080;

  // Video configuration
  static const int maxVideoSize = 100 * 1024 * 1024; // 100MB
  static const Duration maxVideoDuration = Duration(minutes: 10);

  // Network configuration
  static const Duration connectionTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  static const int maxRetries = 3;

  // UI configuration
  static const Duration animationDuration = Duration(milliseconds: 300);
  static const double defaultPadding = 16.0;
  static const double defaultMargin = 16.0;
  static const double defaultBorderRadius = 8.0;

  // Environment configuration
  static Environment get environment {
    const env =
        String.fromEnvironment('ENVIRONMENT', defaultValue: 'production');
    switch (env) {
      case 'development':
        return Environment.development;
      case 'staging':
        return Environment.staging;
      case 'production':
        return Environment.production;
      default:
        return Environment.production;
    }
  }

  static bool get isDebugMode => environment == Environment.development;
  static bool get isStaging => environment == Environment.staging;
  static bool get isProduction => environment == Environment.production;
}

enum Environment { development, staging, production }

class FeatureFlags {
  static bool get enableDarkMode => true;
  static bool get enableLanguageSwitching => true;
  static bool get enableLocationServices => true;
  static bool get enableCamera => true;
  static bool get enableMicrophone => true;
  static bool get enableBluetooth => true;
  static bool get enableNfc => false; // Not yet implemented
  static bool get enableAugmentedReality => false; // Not yet implemented
}
