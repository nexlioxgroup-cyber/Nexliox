// Questora Notifications Screen
// FR-PX1 - Questora Notifications Screen
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/models.dart';

class QuestoraNotificationsScreen extends StatefulWidget {
  const QuestoraNotificationsScreen({super.key});

  @override
  State<QuestoraNotificationsScreen> createState() =>
      _QuestoraNotificationsScreenState();
}

class _QuestoraNotificationsScreenState
    extends State<QuestoraNotificationsScreen> {
  final QuestoraApiService _apiService = QuestoraApiService();
  List<QuestoraNotification> _notifications = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    try {
      setState(() {
        _isLoading = true;
      });

      final notifications = await _apiService.getNotifications();

      setState(() {
        _notifications = notifications;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Error loading notifications: \$e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          IconButton(
            icon: const Icon(Icons.markunread_mailbox),
            onPressed: () {
              // Mark all as read
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadNotifications,
        child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _notifications.isEmpty
                ? const Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.notifications,
                            size: 100, color: Colors.grey),
                        SizedBox(height: 16),
                        Text('No notifications',
                            style: TextStyle(fontSize: 18)),
                        SizedBox(height: 8),
                        Text('New notifications will appear here',
                            style: TextStyle(color: Colors.grey)),
                      ],
                    ),
                  )
                : ListView.builder(
                    itemCount: _notifications.length,
                    itemBuilder: (context, index) {
                      final notification = _notifications[index];
                      return _buildNotificationCard(notification);
                    },
                  ),
      ),
    );
  }

  Widget _buildNotificationCard(QuestoraNotification notification) {
    IconData iconData = Icons.notifications;
    Color iconColor = Colors.grey;

    switch (notification.type) {
      case 'answer':
        iconData = Icons.comment;
        iconColor = Colors.blue;
        break;
      case 'follow':
        iconData = Icons.person_add;
        iconColor = Colors.green;
        break;
      case 'upvote':
        iconData = Icons.thumb_up;
        iconColor = Colors.orange;
        break;
      case 'comment':
        iconData = Icons.chat;
        iconColor = Colors.purple;
        break;
      default:
        iconData = Icons.notifications;
        iconColor = Colors.grey;
    }

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      color: notification.isRead ? null : Colors.grey[50],
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: iconColor,
          child: Icon(iconData, color: Colors.white),
        ),
        title: Text(
          notification.title,
          style: TextStyle(
            fontWeight:
                notification.isRead ? FontWeight.normal : FontWeight.bold,
          ),
        ),
        subtitle: Text(
          notification.content,
          style: TextStyle(
            color: notification.isRead ? Colors.grey[600] : Colors.black87,
          ),
        ),
        trailing: Text(
          _formatTime(notification.createdAt),
          style: const TextStyle(fontSize: 12, color: Colors.grey),
        ),
        onTap: () {
          _markNotificationAsRead(notification);

          // Navigate based on notification type
          switch (notification.type) {
            case 'answer':
              // Navigate to question
              break;
            case 'follow':
              // Navigate to user profile
              break;
            case 'upvote':
              // Navigate to user's content
              break;
            default:
              // Default navigation
              break;
          }
        },
      ),
    );
  }

  void _markNotificationAsRead(QuestoraNotification notification) {
    final index = _notifications.indexOf(notification);
    if (index != -1) {
      setState(() {
        _notifications[index] = _notifications[index].copyWith(isRead: true);
      });
    }
  }

  String _formatTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }
}
