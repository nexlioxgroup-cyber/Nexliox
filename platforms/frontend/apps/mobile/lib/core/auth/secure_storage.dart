import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  static final SecureStorageService _instance =
      SecureStorageService._internal();
  factory SecureStorageService() => _instance;
  SecureStorageService._internal();

  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  // Read a value
  Future<String?> read({required String key}) async {
    return await _storage.read(key: key);
  }

  // Write a value
  Future<void> write({required String key, required String value}) async {
    await _storage.write(key: key, value: value);
  }

  // Delete a value
  Future<void> delete({required String key}) async {
    await _storage.delete(key: key);
  }

  // Delete all values
  Future<void> deleteAll() async {
    await _storage.deleteAll();
  }

  // Read all values
  Future<Map<String, String>> readAll() async {
    return await _storage.readAll();
  }

  // Check if a key exists
  Future<bool> containsKey({required String key}) async {
    final value = await _storage.read(key: key);
    return value != null;
  }

  // Specific methods for different data types

  // Tokens
  Future<void> storeTokens(
      {required String accessToken, required String refreshToken}) async {
    await _storage.write(key: 'access_token', value: accessToken);
    await _storage.write(key: 'refresh_token', value: refreshToken);
  }

  Future<Map<String, String>> getTokens() async {
    final accessToken = await _storage.read(key: 'access_token');
    final refreshToken = await _storage.read(key: 'refresh_token');

    return {
      'access_token': accessToken ?? '',
      'refresh_token': refreshToken ?? '',
    };
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
  }

  // User preferences
  Future<void> storeUserPreferences(Map<String, dynamic> preferences) async {
    for (final entry in preferences.entries) {
      if (entry.value is String) {
        await _storage.write(key: 'user_pref_${entry.key}', value: entry.value);
      } else {
        await _storage.write(
            key: 'user_pref_${entry.key}', value: entry.value.toString());
      }
    }
  }

  Future<Map<String, String>> getUserPreferences() async {
    final allValues = await _storage.readAll();
    final userPrefs = <String, String>{};

    allValues.forEach((key, value) {
      if (key.startsWith('user_pref_')) {
        userPrefs[key.replaceFirst('user_pref_', '')] = value;
      }
    });

    return userPrefs;
  }

  // Device-specific data
  Future<void> storeDeviceData(
      {required String deviceId, required String deviceToken}) async {
    await _storage.write(key: 'device_id', value: deviceId);
    await _storage.write(key: 'device_token', value: deviceToken);
  }

  Future<Map<String, String>> getDeviceData() async {
    final deviceId = await _storage.read(key: 'device_id');
    final deviceToken = await _storage.read(key: 'device_token');

    return {
      'device_id': deviceId ?? '',
      'device_token': deviceToken ?? '',
    };
  }

  // Biometric data flag
  Future<void> setBiometricEnabled(bool enabled) async {
    await _storage.write(key: 'biometric_enabled', value: enabled.toString());
  }

  Future<bool> isBiometricEnabled() async {
    final value = await _storage.read(key: 'biometric_enabled');
    return value == 'true';
  }

  // Session data
  Future<void> storeSessionData(Map<String, String> sessionData) async {
    for (final entry in sessionData.entries) {
      await _storage.write(key: 'session_${entry.key}', value: entry.value);
    }
  }

  Future<Map<String, String>> getSessionData() async {
    final allValues = await _storage.readAll();
    final sessionData = <String, String>{};

    allValues.forEach((key, value) {
      if (key.startsWith('session_')) {
        sessionData[key.replaceFirst('session_', '')] = value;
      }
    });

    return sessionData;
  }

  Future<void> clearSessionData() async {
    final allKeys = await _storage.readAll();
    for (final key in allKeys.keys) {
      if (key.startsWith('session_')) {
        await _storage.delete(key: key);
      }
    }
  }
}
