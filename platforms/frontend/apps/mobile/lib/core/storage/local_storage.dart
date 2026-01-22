import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class LocalStorage {
  static SharedPreferences? _preferences;

  static Future<void> init() async {
    _preferences = await SharedPreferences.getInstance();
  }

  static SharedPreferences get _prefs {
    if (_preferences == null) {
      throw Exception('LocalStorage not initialized. Call init() first.');
    }
    return _preferences!;
  }

  // String operations
  static Future<bool> setString(String key, String value) async {
    return await _prefs.setString(key, value);
  }

  static String? getString(String key, {String? defaultValue}) {
    return _prefs.getString(key) ?? defaultValue;
  }

  // Integer operations
  static Future<bool> setInt(String key, int value) async {
    return await _prefs.setInt(key, value);
  }

  static int? getInt(String key, {int? defaultValue}) {
    return _prefs.getInt(key) ?? defaultValue;
  }

  // Double operations
  static Future<bool> setDouble(String key, double value) async {
    return await _prefs.setDouble(key, value);
  }

  static double? getDouble(String key, {double? defaultValue}) {
    return _prefs.getDouble(key) ?? defaultValue;
  }

  // Boolean operations
  static Future<bool> setBool(String key, bool value) async {
    return await _prefs.setBool(key, value);
  }

  static bool? getBool(String key, {bool? defaultValue}) {
    return _prefs.getBool(key) ?? defaultValue;
  }

  // String list operations
  static Future<bool> setStringList(String key, List<String> value) async {
    return await _prefs.setStringList(key, value);
  }

  static List<String>? getStringList(String key, {List<String>? defaultValue}) {
    return _prefs.getStringList(key) ?? defaultValue;
  }

  // Object operations (stored as JSON)
  static Future<bool> setObject(String key, dynamic value) async {
    final jsonString = jsonEncode(value);
    return await _prefs.setString(key, jsonString);
  }

  static dynamic getObject(String key, {dynamic defaultValue}) {
    final jsonString = _prefs.getString(key);
    if (jsonString == null) {
      return defaultValue;
    }
    try {
      return jsonDecode(jsonString);
    } catch (e) {
      return defaultValue;
    }
  }

  // Typed object operations with generics
  static Future<bool> setTypedObject<T>(
      String key, T value, T Function(dynamic) fromJson) async {
    final map = _encodeObject(value, fromJson);
    final jsonString = jsonEncode(map);
    return await _prefs.setString(key, jsonString);
  }

  static T? getTypedObject<T>(String key, T Function(dynamic) fromJson,
      {T? defaultValue}) {
    final jsonString = _prefs.getString(key);
    if (jsonString == null) {
      return defaultValue;
    }
    try {
      final decoded = jsonDecode(jsonString);
      return fromJson(decoded);
    } catch (e) {
      return defaultValue;
    }
  }

  // Encode object to map (helper function)
  static Map<String, dynamic> _encodeObject<T>(
      T obj, T Function(dynamic) fromJson) {
    // This is a simplified implementation
    // In a real scenario, you'd have specific encoding logic for each type
    if (obj is Map<String, dynamic>) {
      return obj;
    }
    // For custom objects, you'd call their toJson method
    // For example, if T is a User class: return obj.toJson();
    return {};
  }

  // Delete operations
  static Future<bool> remove(String key) async {
    return await _prefs.remove(key);
  }

  static Future<bool> clear() async {
    return await _prefs.clear();
  }

  // Check if key exists
  static bool containsKey(String key) {
    return _prefs.containsKey(key);
  }

  // Get all keys
  static Set<String> getKeys() {
    return _prefs.getKeys();
  }

  // Count operations
  static int get length => _prefs.getKeys().length;

  // Check if storage is empty
  static bool get isEmpty => _prefs.getKeys().isEmpty;

  static bool get isNotEmpty => _prefs.getKeys().isNotEmpty;
}

// Base class for models that need local storage support
abstract class StorableModel {
  String get storageKey;
  Map<String, dynamic> toJson();

  // Save to local storage
  Future<bool> save() async {
    return await LocalStorage.setObject(storageKey, toJson());
  }

  // Load from local storage
  static Future<T?> load<T extends StorableModel>(
    String key,
    T Function(Map<String, dynamic> json) fromJson,
  ) async {
    final data = LocalStorage.getObject(key);
    if (data == null) return null;
    if (data is! Map<String, dynamic>) return null;
    return fromJson(data);
  }

  // Delete from local storage
  Future<bool> delete() async {
    return await LocalStorage.remove(storageKey);
  }
}

// Example implementation of a storable model
class UserPreferences extends StorableModel {
  final bool notificationsEnabled;
  final String languageCode;
  final bool darkMode;
  final double fontSize;
  final List<String> favoriteCategories;

  UserPreferences({
    required this.notificationsEnabled,
    required this.languageCode,
    required this.darkMode,
    required this.fontSize,
    required this.favoriteCategories,
  });

  @override
  String get storageKey => 'user_preferences';

  @override
  Map<String, dynamic> toJson() {
    return {
      'notifications_enabled': notificationsEnabled,
      'language_code': languageCode,
      'dark_mode': darkMode,
      'font_size': fontSize,
      'favorite_categories': favoriteCategories,
    };
  }

  factory UserPreferences.fromJson(Map<String, dynamic> json) {
    return UserPreferences(
      notificationsEnabled: json['notifications_enabled'] ?? true,
      languageCode: json['language_code'] ?? 'en',
      darkMode: json['dark_mode'] ?? false,
      fontSize: json['font_size']?.toDouble() ?? 14.0,
      favoriteCategories: List<String>.from(json['favorite_categories'] ?? []),
    );
  }

  static Future<UserPreferences?> load() async {
    return await StorableModel.load<UserPreferences>(
      'user_preferences',
      (json) => UserPreferences.fromJson(json),
    );
  }
}

// Utility class for common storage operations
class StorageUtils {
  // Save a list of objects
  static Future<bool> saveObjectList<T>(
    String key,
    List<T> objects,
    Map<String, dynamic> Function(T) toJson,
  ) async {
    final jsonList = objects.map((obj) => toJson(obj)).toList();
    return await LocalStorage.setObject(key, jsonList);
  }

  // Load a list of objects
  static Future<List<T>?> loadObjectList<T>(
    String key,
    T Function(Map<String, dynamic>) fromJson,
  ) async {
    final data = LocalStorage.getObject(key);
    if (data == null) return null;
    if (data is! List) return null;

    try {
      return data
          .map((item) => fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (e) {
      return null;
    }
  }

  // Increment a counter
  static Future<int> incrementCounter(String key,
      {int initialValue = 0}) async {
    final currentValue = LocalStorage.getInt(key, defaultValue: initialValue);
    final newValue = (currentValue ?? initialValue) + 1;
    await LocalStorage.setInt(key, newValue);
    return newValue;
  }

  // Decrement a counter
  static Future<int> decrementCounter(String key,
      {int initialValue = 0}) async {
    final currentValue = LocalStorage.getInt(key, defaultValue: initialValue);
    final newValue = (currentValue ?? initialValue) - 1;
    await LocalStorage.setInt(key, newValue >= 0 ? newValue : 0);
    return newValue >= 0 ? newValue : 0;
  }

  // Get counter value
  static int getCounter(String key, {int initialValue = 0}) {
    return LocalStorage.getInt(key, defaultValue: initialValue) ?? initialValue;
  }

  // Check if first time user
  static Future<bool> setFirstTimeUser() async {
    if (LocalStorage.getBool('first_time_user') == null) {
      await LocalStorage.setBool('first_time_user', true);
      return true;
    }
    return false;
  }

  static bool isFirstTimeUser() {
    return LocalStorage.getBool('first_time_user', defaultValue: true) ?? true;
  }

  // Cache with expiration
  static Future<bool> setCachedData(
      String key, dynamic data, Duration expiration) async {
    final cacheData = {
      'data': data,
      'expires_at': DateTime.now().add(expiration).millisecondsSinceEpoch,
    };
    return await LocalStorage.setObject(key, cacheData);
  }

  static dynamic getCachedData(String key, {dynamic defaultValue}) {
    final cacheData = LocalStorage.getObject(key);
    if (cacheData == null) return defaultValue;
    if (cacheData is! Map<String, dynamic>) return defaultValue;

    final expiresAt = cacheData['expires_at'];
    if (expiresAt == null) return defaultValue;

    final expirationTime = DateTime.fromMillisecondsSinceEpoch(expiresAt);
    if (DateTime.now().isAfter(expirationTime)) {
      // Cache expired, remove it
      LocalStorage.remove(key);
      return defaultValue;
    }

    return cacheData['data'];
  }
}
