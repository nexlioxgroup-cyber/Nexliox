import 'dart:convert';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class HiveSphereApiService {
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

  // Get all communities
  Future<List<Map<String, dynamic>>> getCommunities({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.communitiesEndpoint}'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load communities: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting communities: $e');
    }
  }

  // Get community by ID
  Future<Map<String, dynamic>> getCommunityById(String id,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.communitiesEndpoint}/$id'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load community: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting community: $e');
    }
  }

  // Get posts in a community
  Future<List<Map<String, dynamic>>> getPostsByCommunity(String communityId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.postsEndpoint}?communityId=$communityId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load posts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting posts: $e');
    }
  }

  // Get user's posts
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

  // Create a new community
  Future<Map<String, dynamic>> createCommunity({
    required Map<String, dynamic> communityData,
    String? token,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl${AppConstants.communitiesEndpoint}'),
        headers: _getHeaders(token),
        body: json.encode(communityData),
      );

      if (response.statusCode == 201) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to create community: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error creating community: $e');
    }
  }

  // Join a community
  Future<bool> joinCommunity(String communityId, {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.communitiesEndpoint}/$communityId/join'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error joining community: $e');
    }
  }

  // Leave a community
  Future<bool> leaveCommunity(String communityId, {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.communitiesEndpoint}/$communityId/leave'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error leaving community: $e');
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
}
