import 'dart:convert';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class PixoraApiService {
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

  // Get user's feed
  Future<List<Map<String, dynamic>>> getFeed({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/feed'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load feed: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting feed: $e');
    }
  }

  // Get user's profile posts
  Future<List<Map<String, dynamic>>> getUserPosts(String userId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}?userId=$userId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load user posts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting user posts: $e');
    }
  }

  // Get post by ID
  Future<Map<String, dynamic>> getPostById(String id, {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/$id'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load post: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting post: $e');
    }
  }

  // Create a new post
  Future<Map<String, dynamic>> createPost({
    required Map<String, dynamic> postData,
    String? token,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}'),
        headers: _getHeaders(token),
        body: json.encode(postData),
      );

      if (response.statusCode == 201) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to create post: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error creating post: $e');
    }
  }

  // Get trending posts
  Future<List<Map<String, dynamic>>> getTrendingPosts({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/trending'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load trending posts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting trending posts: $e');
    }
  }

  // Get explore content
  Future<List<Map<String, dynamic>>> getExploreContent({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/explore'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load explore content: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting explore content: $e');
    }
  }

  // Like/unlike a post
  Future<bool> toggleLike(String postId, bool isLiked, {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.postsEndpoint}/$postId/${isLiked ? 'unlike' : 'like'}'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling like: $e');
    }
  }

  // Save/unsave a post
  Future<bool> toggleSave(String postId, bool isSaved, {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.postsEndpoint}/$postId/${isSaved ? 'unsave' : 'save'}'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling save: $e');
    }
  }

  // Follow/unfollow a user
  Future<bool> toggleFollow(String userId, bool isFollowing,
      {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.usersEndpoint}/$userId/${isFollowing ? 'unfollow' : 'follow'}'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling follow: $e');
    }
  }

  // Get user's saved posts
  Future<List<Map<String, dynamic>>> getSavedPosts({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/saved'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load saved posts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting saved posts: $e');
    }
  }

  // Get user's tagged posts
  Future<List<Map<String, dynamic>>> getTaggedPosts(String userId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.postsEndpoint}/tagged?userId=$userId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load tagged posts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting tagged posts: $e');
    }
  }

  // Get user's stories
  Future<List<Map<String, dynamic>>> getStories({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/stories'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load stories: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting stories: $e');
    }
  }

  // Get user's reels
  Future<List<Map<String, dynamic>>> getReels({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.postsEndpoint}/reels'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load reels: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting reels: $e');
    }
  }
}
