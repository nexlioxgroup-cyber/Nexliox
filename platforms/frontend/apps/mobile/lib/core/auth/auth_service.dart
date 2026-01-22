import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;
import '../api/api_endpoints.dart';

class AuthService {
  final FlutterSecureStorage _storage;
  final http.Client _httpClient;

  AuthService({
    required FlutterSecureStorage storage,
    required http.Client httpClient,
  })  : _storage = storage,
        _httpClient = httpClient;

  // Check if user is logged in
  Future<bool> isLoggedIn() async {
    final token = await _storage.read(key: 'access_token');
    return token != null && token.isNotEmpty;
  }

  // Get stored tokens
  Future<Map<String, String>> getTokens() async {
    final accessToken = await _storage.read(key: 'access_token');
    final refreshToken = await _storage.read(key: 'refresh_token');

    return {
      'access_token': accessToken ?? '',
      'refresh_token': refreshToken ?? '',
    };
  }

  // Login
  Future<AuthResponse> login(String email, String password) async {
    final response = await _httpClient.post(
      Uri.parse(ApiEndpoints.login),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final tokens = data['tokens'];

      // Store tokens securely
      await _storage.write(key: 'access_token', value: tokens['access_token']);
      await _storage.write(
          key: 'refresh_token', value: tokens['refresh_token']);

      return AuthResponse.fromJson(data);
    } else {
      throw AuthException('Login failed: ${response.statusCode}');
    }
  }

  // Register
  Future<AuthResponse> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
  }) async {
    final response = await _httpClient.post(
      Uri.parse(ApiEndpoints.register),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'password': password,
        'firstName': firstName,
        'lastName': lastName,
      }),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      final data = jsonDecode(response.body);
      final tokens = data['tokens'];

      // Store tokens securely
      await _storage.write(key: 'access_token', value: tokens['access_token']);
      await _storage.write(
          key: 'refresh_token', value: tokens['refresh_token']);

      return AuthResponse.fromJson(data);
    } else {
      throw AuthException('Registration failed: ${response.statusCode}');
    }
  }

  // Logout
  Future<void> logout() async {
    // Clear stored tokens
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
    await _storage.delete(key: 'user_profile');
  }

  // Refresh token
  Future<String?> refreshToken() async {
    final refreshToken = await _storage.read(key: 'refresh_token');
    if (refreshToken == null || refreshToken.isEmpty) {
      return null;
    }

    try {
      final response = await _httpClient.post(
        Uri.parse(ApiEndpoints.refresh),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'refresh_token': refreshToken}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final newAccessToken = data['access_token'];

        // Update stored access token
        await _storage.write(key: 'access_token', value: newAccessToken);

        return newAccessToken;
      } else {
        // Refresh failed, user needs to log in again
        await logout();
        return null;
      }
    } catch (e) {
      // Refresh failed, user needs to log in again
      await logout();
      return null;
    }
  }

  // Verify email
  Future<bool> verifyEmail(String email, String verificationCode) async {
    final response = await _httpClient.post(
      Uri.parse(ApiEndpoints.verifyEmail),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'verification_code': verificationCode,
      }),
    );

    return response.statusCode == 200;
  }

  // Forgot password
  Future<bool> forgotPassword(String email) async {
    final response = await _httpClient.post(
      Uri.parse(ApiEndpoints.forgotPassword),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email}),
    );

    return response.statusCode == 200;
  }

  // Reset password
  Future<bool> resetPassword(
      String email, String newPassword, String resetCode) async {
    final response = await _httpClient.post(
      Uri.parse(ApiEndpoints.resetPassword),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'new_password': newPassword,
        'reset_code': resetCode,
      }),
    );

    return response.statusCode == 200;
  }
}

class AuthResponse {
  final String status;
  final Map<String, String> tokens;
  final Map<String, dynamic>? user;

  AuthResponse({
    required this.status,
    required this.tokens,
    this.user,
  });

  factory AuthResponse.fromJson(Map<String, dynamic> json) {
    return AuthResponse(
      status: json['status'],
      tokens: {
        'access_token': json['tokens']['access_token'],
        'refresh_token': json['tokens']['refresh_token'],
      },
      user: json['user'] as Map<String, dynamic>?,
    );
  }
}

class AuthException implements Exception {
  final String message;
  AuthException(this.message);

  @override
  String toString() => 'AuthException: $message';
}
