import 'package:flutter/material.dart';

class PingloNotificationsScreen extends StatefulWidget {
  const PingloNotificationsScreen({super.key});

  @override
  State<PingloNotificationsScreen> createState() =>
      _PingloNotificationsScreenState();
}

class _PingloNotificationsScreenState extends State<PingloNotificationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () {
              // Navigate to notification settings
              Navigator.pushNamed(context, '/pinglo/notification-settings');
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Notification filter tabs
          const SizedBox(
            height: 50,
            child: TabBar(
              isScrollable: true,
              tabs: [
                Tab(text: 'All'),
                Tab(text: 'Unread'),
                Tab(text: 'Chats'),
                Tab(text: 'Calls'),
                Tab(text: 'Account'),
              ],
            ),
          ),
          Expanded(
            child: TabBarView(
              children: [
                _buildNotificationList(),
                _buildNotificationList(unreadOnly: true),
                _buildNotificationList(notificationType: 'chat'),
                _buildNotificationList(notificationType: 'call'),
                _buildNotificationList(notificationType: 'account'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNotificationList(
      {bool unreadOnly = false, String? notificationType}) {
    List<NotificationItem> notifications = [
      NotificationItem(
        type: 'chat',
        title: 'Alex Johnson',
        content: 'Hey, are we still meeting tomorrow?',
        timestamp: DateTime.now().subtract(const Duration(minutes: 5)),
        isUnread: true,
        icon: Icons.chat_bubble,
      ),
      NotificationItem(
        type: 'call',
        title: 'Sarah Williams',
        content: 'Missed voice call',
        timestamp: DateTime.now().subtract(const Duration(minutes: 15)),
        isUnread: true,
        icon: Icons.call_missed,
      ),
      NotificationItem(
        type: 'chat',
        title: 'Team Group',
        content: 'Sarah sent a photo',
        timestamp: DateTime.now().subtract(const Duration(hours: 1)),
        isUnread: false,
        icon: Icons.group,
      ),
      NotificationItem(
        type: 'account',
        title: 'Account Security',
        content: 'New device logged in to your account',
        timestamp: DateTime.now().subtract(const Duration(hours: 2)),
        isUnread: false,
        icon: Icons.security,
      ),
      NotificationItem(
        type: 'call',
        title: 'Michael Chen',
        content: 'Left a voice message',
        timestamp: DateTime.now().subtract(const Duration(hours: 3)),
        isUnread: false,
        icon: Icons.voicemail,
      ),
    ];

    // Filter notifications based on parameters
    if (unreadOnly) {
      notifications = notifications.where((item) => item.isUnread).toList();
    }
    if (notificationType != null) {
      notifications =
          notifications.where((item) => item.type == notificationType).toList();
    }

    return ListView.builder(
      itemCount: notifications.length,
      itemBuilder: (context, index) {
        final notification = notifications[index];
        return _buildNotificationItem(notification);
      },
    );
  }

  Widget _buildNotificationItem(NotificationItem notification) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 4.0),
      child: ListTile(
        leading: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: notification.isUnread
                ? Theme.of(context).primaryColor
                : Colors.grey[300],
            borderRadius: BorderRadius.circular(20),
          ),
          child: Icon(
            notification.icon,
            color: notification.isUnread ? Colors.white : Colors.grey[600],
          ),
        ),
        title: Text(
          notification.title,
          style: TextStyle(
            fontWeight:
                notification.isUnread ? FontWeight.bold : FontWeight.normal,
          ),
        ),
        subtitle: Text(
          notification.content,
          style: TextStyle(
            color: notification.isUnread ? Colors.black87 : Colors.grey[600],
          ),
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            Text(
              _formatTime(notification.timestamp),
              style: const TextStyle(fontSize: 12),
            ),
            if (notification.isUnread)
              Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: Colors.red,
                  shape: BoxShape.circle,
                ),
              ),
          ],
        ),
        onTap: () {
          // Mark as read and navigate
          _markAsRead(notification);
        },
      ),
    );
  }

  void _markAsRead(NotificationItem notification) {
    // Mark notification as read
    setState(() {
      notification.isUnread = false;
    });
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

class NotificationItem {
  String type;
  String title;
  String content;
  DateTime timestamp;
  bool isUnread;
  IconData icon;

  NotificationItem({
    required this.type,
    required this.title,
    required this.content,
    required this.timestamp,
    required this.isUnread,
    required this.icon,
  });
}
