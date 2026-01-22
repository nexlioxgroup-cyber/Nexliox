import 'package:flutter/material.dart';

class HiveSphereChatLiveScreen extends StatefulWidget {
  const HiveSphereChatLiveScreen({super.key});

  @override
  State<HiveSphereChatLiveScreen> createState() =>
      _HiveSphereChatLiveScreenState();
}

class _HiveSphereChatLiveScreenState extends State<HiveSphereChatLiveScreen> {
  final List<ChatMessage> _messages = [
    ChatMessage(
      sender: 'Alex Johnson',
      content:
          'Hey everyone! Anyone interested in discussing the latest tech news?',
      timestamp: DateTime.now().subtract(const Duration(minutes: 5)),
      isOwnMessage: false,
    ),
    ChatMessage(
      sender: 'You',
      content:
          'Sure! I just read an interesting article about AI advancements.',
      timestamp: DateTime.now().subtract(const Duration(minutes: 4)),
      isOwnMessage: true,
    ),
    ChatMessage(
      sender: 'Sarah Williams',
      content: 'I\'m in! What did it say?',
      timestamp: DateTime.now().subtract(const Duration(minutes: 3)),
      isOwnMessage: false,
    ),
  ];

  final TextEditingController _messageController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Live Chat'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          PopupMenuButton(
            onSelected: (value) {
              if (value == 'participants') {
                // Show participants list
              } else if (value == 'settings') {
                // Show chat settings
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'participants',
                child: Text('Participants'),
              ),
              const PopupMenuItem(
                value: 'settings',
                child: Text('Chat Settings'),
              ),
            ],
          ),
        ],
      ),
      body: Column(
        children: [
          // Chat messages list
          Expanded(
            child: ListView.builder(
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final message = _messages[index];
                return _buildMessageItem(message);
              },
            ),
          ),

          // Message input area
          _buildMessageInput(),
        ],
      ),
    );
  }

  Widget _buildMessageItem(ChatMessage message) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 4.0),
      child: Row(
        mainAxisAlignment: message.isOwnMessage
            ? MainAxisAlignment.end
            : MainAxisAlignment.start,
        children: [
          Flexible(
            child: Container(
              margin:
                  const EdgeInsets.only(left: 16, right: 16, top: 8, bottom: 8),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: message.isOwnMessage
                    ? Theme.of(context).primaryColor
                    : Colors.grey[300],
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    message.sender,
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: message.isOwnMessage
                          ? Colors.white
                          : Theme.of(context).primaryColor,
                      fontSize: 12,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    message.content,
                    style: TextStyle(
                      color:
                          message.isOwnMessage ? Colors.white : Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _formatTime(message.timestamp),
                    style: TextStyle(
                      fontSize: 10,
                      color: message.isOwnMessage
                          ? Colors.white70
                          : Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMessageInput() {
    return Padding(
      padding: const EdgeInsets.all(8.0),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _messageController,
              decoration: const InputDecoration(
                hintText: 'Type a message...',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.all(12),
              ),
              onSubmitted: (value) {
                _sendMessage();
              },
            ),
          ),
          const SizedBox(width: 8),
          FloatingActionButton(
            onPressed: _sendMessage,
            backgroundColor: Theme.of(context).primaryColor,
            foregroundColor: Theme.of(context).colorScheme.onPrimary,
            child: const Icon(Icons.send),
          ),
        ],
      ),
    );
  }

  void _sendMessage() {
    final text = _messageController.text.trim();
    if (text.isNotEmpty) {
      setState(() {
        _messages.add(
          ChatMessage(
            sender: 'You',
            content: text,
            timestamp: DateTime.now(),
            isOwnMessage: true,
          ),
        );
      });
      _messageController.clear();
    }
  }

  String _formatTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inMinutes < 1) {
      return 'Just now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h ago';
    } else {
      return '${difference.inDays}d ago';
    }
  }
}

class ChatMessage {
  final String sender;
  final String content;
  final DateTime timestamp;
  final bool isOwnMessage;

  ChatMessage({
    required this.sender,
    required this.content,
    required this.timestamp,
    required this.isOwnMessage,
  });
}
