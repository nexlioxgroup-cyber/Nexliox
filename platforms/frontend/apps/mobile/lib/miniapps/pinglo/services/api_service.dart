import 'dart:convert';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class PingloApiService {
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

  // Get user's chat conversations
  Future<List<Map<String, dynamic>>> getConversations({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.conversationsEndpoint}'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load conversations: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting conversations: $e');
    }
  }

  // Get messages in a conversation
  Future<List<Map<String, dynamic>>> getMessages(String conversationId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.messagesEndpoint}?conversationId=$conversationId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load messages: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting messages: $e');
    }
  }

  // Send a message
  Future<Map<String, dynamic>> sendMessage({
    required Map<String, dynamic> messageData,
    String? token,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl${AppConstants.messagesEndpoint}'),
        headers: _getHeaders(token),
        body: json.encode(messageData),
      );

      if (response.statusCode == 201) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to send message: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error sending message: $e');
    }
  }

  // Create a new conversation
  Future<Map<String, dynamic>> createConversation({
    required Map<String, dynamic> conversationData,
    String? token,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl${AppConstants.conversationsEndpoint}'),
        headers: _getHeaders(token),
        body: json.encode(conversationData),
      );

      if (response.statusCode == 201) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to create conversation: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error creating conversation: $e');
    }
  }

  // Get user's contacts
  Future<List<Map<String, dynamic>>> getContacts({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.usersEndpoint}/contacts'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to load contacts: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting contacts: $e');
    }
  }

  // Search for users
  Future<List<Map<String, dynamic>>> searchUsers(String query,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.usersEndpoint}/search?q=$query'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception('Failed to search users: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error searching users: $e');
    }
  }

  // Get user profile
  Future<Map<String, dynamic>> getUserProfile(String userId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.usersEndpoint}/$userId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load user profile: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting user profile: $e');
    }
  }

  // Update user profile
  Future<Map<String, dynamic>> updateUserProfile({
    required String userId,
    required Map<String, dynamic> profileData,
    String? token,
  }) async {
    try {
      final response = await http.put(
        Uri.parse('$_baseUrl${AppConstants.usersEndpoint}/$userId'),
        headers: _getHeaders(token),
        body: json.encode(profileData),
      );

      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception(
            'Failed to update user profile: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error updating user profile: $e');
    }
  }

  // Mark messages as read
  Future<bool> markMessagesAsRead(String conversationId,
      {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.messagesEndpoint}/mark-as-read?conversationId=$conversationId'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error marking messages as read: $e');
    }
  }

  // Get starred messages
  Future<List<Map<String, dynamic>>> getStarredMessages({String? token}) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl${AppConstants.messagesEndpoint}/starred'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load starred messages: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting starred messages: $e');
    }
  }

  // Toggle message star
  Future<bool> toggleMessageStar(String messageId, bool isStarred,
      {String? token}) async {
    try {
      final response = await http.post(
        Uri.parse(
            '$_baseUrl${AppConstants.messagesEndpoint}/$messageId/${isStarred ? 'unstar' : 'star'}'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error toggling message star: $e');
    }
  }

  // Get media messages
  Future<List<Map<String, dynamic>>> getMediaMessages(String conversationId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.messagesEndpoint}/media?conversationId=$conversationId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load media messages: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting media messages: $e');
    }
  }

  // Get document messages
  Future<List<Map<String, dynamic>>> getDocumentMessages(String conversationId,
      {String? token}) async {
    try {
      final response = await http.get(
        Uri.parse(
            '$_baseUrl${AppConstants.messagesEndpoint}/documents?conversationId=$conversationId'),
        headers: _getHeaders(token),
      );

      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.cast<Map<String, dynamic>>();
      } else {
        throw Exception(
            'Failed to load document messages: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Error getting document messages: $e');
    }
  }

  // Delete message
  Future<bool> deleteMessage(String messageId, {String? token}) async {
    try {
      final response = await http.delete(
        Uri.parse('$_baseUrl${AppConstants.messagesEndpoint}/$messageId'),
        headers: _getHeaders(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      throw Exception('Error deleting message: $e');
    }
  }
}
