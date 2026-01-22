import 'package:flutter/foundation.dart';
import '../models/message.dart';

class ChatProvider with ChangeNotifier {
  List<Message> _messages = [];
  List<Message> _chatMessages = [];
  List<String> _activeChats = [];
  Message? _selectedMessage;
  bool _isLoading = false;
  String? _error;

  // Getters
  List<Message> get messages => _messages;
  List<Message> get chatMessages => _chatMessages;
  List<String> get activeChats => _activeChats;
  Message? get selectedMessage => _selectedMessage;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Setters
  set isLoading(bool value) {
    _isLoading = value;
    notifyListeners();
  }

  set error(String? value) {
    _error = value;
    notifyListeners();
  }

  // Methods
  void addMessage(Message message) {
    _messages.add(message);
    _chatMessages.add(message);
    // Add to active chats if not already present
    if (!_activeChats.contains(message.receiverId)) {
      _activeChats.add(message.receiverId);
    }
    notifyListeners();
  }

  void updateMessage(Message message) {
    final index = _messages.indexWhere((m) => m.id == message.id);
    if (index != -1) {
      _messages[index] = message;
      notifyListeners();
    }
  }

  void removeMessage(String messageId) {
    _messages.removeWhere((message) => message.id == messageId);
    _chatMessages.removeWhere((message) => message.id == messageId);
    notifyListeners();
  }

  void setSelectedMessage(Message? message) {
    _selectedMessage = message;
    notifyListeners();
  }

  void markAsDelivered(String messageId) {
    final messageIndex = _messages.indexWhere((m) => m.id == messageId);
    if (messageIndex != -1) {
      final message = _messages[messageIndex];
      _messages[messageIndex] = message.copyWith(
        isDelivered: true,
        deliveredAt: DateTime.now(),
        status: MessageStatus.delivered,
      );

      final chatIndex = _chatMessages.indexWhere((m) => m.id == messageId);
      if (chatIndex != -1) {
        _chatMessages[chatIndex] = _chatMessages[chatIndex].copyWith(
          isDelivered: true,
          deliveredAt: DateTime.now(),
          status: MessageStatus.delivered,
        );
      }

      notifyListeners();
    }
  }

  void markAsRead(String messageId) {
    final messageIndex = _messages.indexWhere((m) => m.id == messageId);
    if (messageIndex != -1) {
      final message = _messages[messageIndex];
      _messages[messageIndex] = message.copyWith(
        isRead: true,
        readAt: DateTime.now(),
        status: MessageStatus.read,
      );

      final chatIndex = _chatMessages.indexWhere((m) => m.id == messageId);
      if (chatIndex != -1) {
        _chatMessages[chatIndex] = _chatMessages[chatIndex].copyWith(
          isRead: true,
          readAt: DateTime.now(),
          status: MessageStatus.read,
        );
      }

      notifyListeners();
    }
  }

  void sendMessage(Message message) {
    _messages.add(message);
    _chatMessages.add(message);
    // Add to active chats if not already present
    if (!_activeChats.contains(message.receiverId)) {
      _activeChats.add(message.receiverId);
    }
    notifyListeners();
  }

  void setMessages(List<Message> messages) {
    _messages = messages;
    notifyListeners();
  }

  void setChatMessages(List<Message> messages) {
    _chatMessages = messages;
    notifyListeners();
  }

  void setActiveChats(List<String> chats) {
    _activeChats = chats;
    notifyListeners();
  }

  void clearChat(String userId) {
    _chatMessages.removeWhere((message) =>
        message.senderId == userId || message.receiverId == userId);
    notifyListeners();
  }

  void deleteChat(String userId) {
    _messages.removeWhere((message) =>
        message.senderId == userId || message.receiverId == userId);
    _chatMessages.removeWhere((message) =>
        message.senderId == userId || message.receiverId == userId);
    _activeChats.remove(userId);
    notifyListeners();
  }
}
