import 'dart:convert';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class VisionDeskApiService {
  final String _baseUrl = AppConstants.baseUrl;
  final Map<String, String> _headers = {
    'Content-Type': 'application/json',
  };

  // Add auth token to headers if available
  Map<String, String> _getHeaders([String? token]) {
    final headers = Map<String, String>.from(_headers);
    if (token != null) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  // Get video analytics
  Future<Map<String, dynamic>> getVideoAnalytics(String videoId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/$videoId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load video analytics: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting video analytics: $e');
    }
  }

  // Get all video analytics
  Future<List<Map<String, dynamic>>> getAllVideoAnalytics(
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load analytics: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting analytics: $e');
    }
  }

  // Get video revenue
  Future<Map<String, dynamic>> getVideoRevenue(String videoId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.revenueEndpoint}/$videoId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load video revenue: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting video revenue: $e');
    }
  }

  // Get overall revenue
  Future<Map<String, dynamic>> getOverallRevenue({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.revenueEndpoint}/overall'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load overall revenue: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting overall revenue: $e');
    }
  }

  // Get audience analytics
  Future<Map<String, dynamic>> getAudienceAnalytics({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/audience'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load audience analytics: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting audience analytics: $e');
    }
  }

  // Get engagement metrics
  Future<Map<String, dynamic>> getEngagementMetrics({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/engagement'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load engagement metrics: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting engagement metrics: $e');
    }
  }

  // Get content performance
  Future<List<Map<String, dynamic>>> getContentPerformance(
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.analyticsEndpoint}/content-performance'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load content performance: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting content performance: $e');
    }
  }

  // Get custom dashboard data
  Future<Map<String, dynamic>> getCustomDashboardData({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/dashboard'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load dashboard data: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting dashboard data: $e');
    }
  }

  // Get benchmarking data
  Future<Map<String, dynamic>> getBenchmarkingData({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/benchmarking'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load benchmarking data: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting benchmarking data: $e');
    }
  }

  // Get competitor analytics
  Future<List<Map<String, dynamic>>> getCompetitorAnalytics(
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/competitors'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load competitor analytics: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting competitor analytics: $e');
    }
  }

  // Get goal progress
  Future<Map<String, dynamic>> getGoalProgress({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/goals'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load goal progress: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting goal progress: $e');
    }
  }

  // Export data
  Future<String> exportData({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.analyticsEndpoint}/export'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return response.body;
      } else {
        throw Exception('Failed to export data: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error exporting data: $e');
    }
  }
}
