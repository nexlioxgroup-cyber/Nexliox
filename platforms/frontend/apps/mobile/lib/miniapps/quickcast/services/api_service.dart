// QuickCast API Service
// Service for handling API calls for QuickCast mini app
import 'dart:convert';
import 'package:http/http.dart' as http;

class QuickCastApiService {
  static const String _baseUrl = 'https://api.nexliox.com/quickcast';
  static const String _apiKey =
      'YOUR_API_KEY'; // This should be replaced with proper auth

  // Headers for API requests
  Map<String, String> get _headers {
    return {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $_apiKey', // This should use proper auth token
    };
  }

  // Get user's timeline
  Future<List<Map<String, dynamic>>> getTimeline() async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/timeline'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load timeline: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting timeline: $e');
    }
  }

  // Get user's notifications
  Future<List<Map<String, dynamic>>> getNotifications() async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/notifications'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load notifications: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting notifications: $e');
    }
  }

  // Get explore content
  Future<Map<String, dynamic>> getExploreContent() async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/explore'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to load explore content: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting explore content: $e');
    }
  }

  // Get trending topics
  Future<List<Map<String, dynamic>>> getTrendingTopics() async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/trends'),
        headers: _headers,
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load trends: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting trends: $e');
    }
  }

  // Post a new tweet
  Future<Map<String, dynamic>> postTweet({
    required String content,
    String? mediaUrl,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/tweets'),
        headers: _headers,
        body: json.encode({
          'content': content,
          'mediaUrl': mediaUrl,
        }),
      );

      if (response.statusCode == 201) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to post tweet: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error posting tweet: $e');
    }
  }

  // Like/unlike a tweet
  Future<bool> toggleLike(String tweetId, bool isLiked) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/tweets/$tweetId/${isLiked ? 'unlike' : 'like'}'),
        headers: _headers,
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling like: $e');
    }
  }

  // Retweet/undo retweet
  Future<bool> toggleRetweet(String tweetId, bool isRetweeted) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl/tweets/$tweetId/${isRetweeted ? 'unretweet' : 'retweet'}'),
        headers: _headers,
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling retweet: $e');
    }
  }

  // Follow/unfollow a user
  Future<bool> toggleFollow(String userId, bool isFollowing) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl/users/$userId/${isFollowing ? 'unfollow' : 'follow'}'),
        headers: _headers,
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling follow: $e');
    }
  }
}
