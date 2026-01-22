import 'package:get_it/get_it.dart';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../api/api_client.dart';
import '../auth/auth_service.dart';
import '../auth/secure_storage.dart';
import '../network/network_info.dart';

// Service locator
GetIt getIt = GetIt.instance;

void setupDependencies() {
  // Singleton registrations
  getIt.registerSingleton<FlutterSecureStorage>(const FlutterSecureStorage());

  // Factory registrations
  getIt.registerFactory<http.Client>(() => http.Client());

  getIt.registerFactory<ApiClient>(
    () => ApiClient(
      baseUrl: 'https://api.nexliox.com',
      storage: getIt<FlutterSecureStorage>(),
    ),
  );

  getIt.registerFactory<AuthService>(
    () => AuthService(
      storage: getIt<FlutterSecureStorage>(),
      httpClient: getIt<http.Client>(),
    ),
  );

  getIt.registerFactory<SecureStorageService>(() => SecureStorageService());

  getIt.registerFactory<NetworkInfo>(() => NetworkInfo());
}

// Helper functions for accessing services
ApiClient getApiClient() => getIt<ApiClient>();
AuthService getAuthService() => getIt<AuthService>();
SecureStorageService getSecureStorageService() => getIt<SecureStorageService>();
NetworkInfo getNetworkInfo() => getIt<NetworkInfo>();

// Dispose function to clean up resources
Future<void> disposeDependencies() async {
  getIt.reset();
}
