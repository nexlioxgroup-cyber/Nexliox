import 'package:flutter/material.dart';

/// Notification screen showing user notifications
class NotificationScreen extends StatelessWidget {
  const NotificationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          TextButton(
            onPressed: () {
              // TODO: Mark all as read
            },
            child: const Text('Mark all read'),
          ),
        ],
      ),
      body: ListView.builder(
        itemCount: 15,
        itemBuilder: (context, index) {
          final types = ['like', 'comment', 'follow', 'mention'];
          final type = types[index % types.length];

          IconData icon;
          String message;

          switch (type) {
            case 'like':
              icon = Icons.favorite;
              message = 'liked your post';
              break;
            case 'comment':
              icon = Icons.comment;
              message = 'commented on your post';
              break;
            case 'follow':
              icon = Icons.person_add;
              message = 'started following you';
              break;
            case 'mention':
              icon = Icons.alternate_email;
              message = 'mentioned you in a post';
              break;
            default:
              icon = Icons.notifications;
              message = 'notification';
          }

          return ListTile(
            leading: Stack(
              children: [
                const CircleAvatar(
                  child: Icon(Icons.person),
                ),
                Positioned(
                  right: 0,
                  bottom: 0,
                  child: Container(
                    padding: const EdgeInsets.all(2),
                    decoration: const BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      icon,
                      size: 14,
                      color: Theme.of(context).primaryColor,
                    ),
                  ),
                ),
              ],
            ),
            title: RichText(
              text: TextSpan(
                style: DefaultTextStyle.of(context).style,
                children: [
                  TextSpan(
                    text: 'User ${index + 1} ',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  TextSpan(text: message),
                ],
              ),
            ),
            subtitle: Text('${index + 1}h ago'),
            trailing: index % 4 == 0
                ? Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: Theme.of(context).primaryColor,
                      shape: BoxShape.circle,
                    ),
                  )
                : null,
            onTap: () {
              // TODO: Navigate to relevant content
            },
          );
        },
      ),
    );
  }
}
