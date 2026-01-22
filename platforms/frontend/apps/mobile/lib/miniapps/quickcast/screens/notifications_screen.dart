// Notifications Screen
// FR-PIP1.3 - Notifications Screen
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/models.dart';

class QuickCastNotificationsScreen extends StatefulWidget {
  const QuickCastNotificationsScreen({super.key});

  @override
  State<QuickCastNotificationsScreen> createState() =>
      _QuickCastNotificationsScreenState();
}

class _QuickCastNotificationsScreenState
    extends State<QuickCastNotificationsScreen> {
  List<NotificationItem> notifications = [];
  bool _isLoading = true;
  // ignore: unused_field
  String _currentTab = 'All';
  final QuickCastApiService _apiService = QuickCastApiService();

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  void _loadNotifications() async {
    try {
      setState(() {
        _isLoading = true;
      });

      final apiNotifications = await _apiService.getNotifications();

      setState(() {
        notifications = apiNotifications
            .map((json) => NotificationItem.fromJson(json))
            .toList();
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        notifications = [
          NotificationItem(
            id: "1",
            type: 'like',
            username: "flutterdev",
            displayName: "Flutter Developer",
            content: "liked your tweet",
            timestamp: "2m",
            profileImage: "https://via.placeholder.com/150",
            isRead: false,
          ),
          NotificationItem(
            id: "2",
            type: 'retweet',
            username: "technews",
            displayName: "Tech News",
            content: "retweeted your tweet",
            timestamp: "1h",
            profileImage: "https://via.placeholder.com/150",
            isRead: false,
          ),
          NotificationItem(
            id: "3",
            type: 'follow',
            username: "mobiledev",
            displayName: "Mobile Dev",
            content: "followed you",
            timestamp: "3h",
            profileImage: "https://via.placeholder.com/150",
            isRead: true,
          ),
          NotificationItem(
            id: "4",
            type: 'comment',
            username: "nexliox",
            displayName: "Nexliox Platform",
            content: "commented: This is an amazing feature!",
            timestamp: "5h",
            profileImage: "https://via.placeholder.com/150",
            isRead: true,
          ),
          NotificationItem(
            id: "5",
            type: 'mention',
            username: "dartlang",
            displayName: "Dart Language",
            content: "mentioned you in a tweet",
            timestamp: "1d",
            profileImage: "https://via.placeholder.com/150",
            isRead: true,
          ),
        ];
        _isLoading = false;
      });

      // Show error snackbar
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Error loading notifications: \$e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () {
              // Navigate to notification settings
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Tabs
          SizedBox(
            height: 50,
            child: TabBar(
              labelColor: Theme.of(context).primaryColor,
              unselectedLabelColor: Colors.grey,
              indicatorColor: Theme.of(context).primaryColor,
              tabs: const [
                Tab(text: 'All'),
                Tab(text: 'Mentions'),
              ],
              onTap: (index) {
                setState(() {
                  _currentTab = index == 0 ? 'All' : 'Mentions';
                });
              },
            ),
          ),
          // Notification list
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : RefreshIndicator(
                    onRefresh: () async {
                      _loadNotifications();
                    },
                    child: ListView.builder(
                      itemCount: notifications.length,
                      itemBuilder: (context, index) {
                        final notification = notifications[index];
                        return _buildNotificationCard(notification);
                      },
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildNotificationCard(NotificationItem notification) {
    IconData iconData;
    Color iconColor;

    switch (notification.type) {
      case 'like':
        iconData = Icons.favorite;
        iconColor = Colors.red;
        break;
      case 'retweet':
        iconData = Icons.repeat;
        iconColor = Colors.green;
        break;
      case 'follow':
        iconData = Icons.person_add;
        iconColor = Colors.blue;
        break;
      case 'comment':
        iconData = Icons.chat_bubble;
        iconColor = Colors.purple;
        break;
      case 'mention':
        iconData = Icons.alternate_email;
        iconColor = Colors.orange;
        break;
      default:
        iconData = Icons.notifications;
        iconColor = Colors.grey;
    }

    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 16),
      color: notification.isRead ? null : Colors.grey[100],
      child: ListTile(
        leading: Stack(
          children: [
            CircleAvatar(
              backgroundImage: NetworkImage(notification.profileImage),
              radius: 24,
            ),
            Positioned(
              bottom: 0,
              right: 0,
              child: Container(
                padding: const EdgeInsets.all(2),
                decoration: BoxDecoration(
                  color: iconColor,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  iconData,
                  size: 16,
                  color: Colors.white,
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
                text: notification.displayName,
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                ),
              ),
              TextSpan(
                text: ' ${notification.content}',
              ),
            ],
          ),
        ),
        subtitle: Text(notification.timestamp),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: () {
          setState(() {
            int index = notifications.indexOf(notification);
            if (index != -1) {
              notifications[index] =
                  notifications[index].copyWith(isRead: true);
            }
          });
          _handleNotificationTap(notification);
        },
      ),
    );
  }

  void _handleNotificationTap(NotificationItem notification) {
    // Handle notification tap - navigate to relevant content
    switch (notification.type) {
      case 'follow':
        // Navigate to user profile
        break;
      case 'like':
      case 'retweet':
      case 'comment':
      case 'mention':
        // Navigate to tweet detail
        break;
    }
  }

  // ignore: unused_element
  void _markAllAsRead() {
    setState(() {
      notifications = notifications
          .map((notification) => notification.copyWith(isRead: true))
          .toList();
    });
  }

  @override
  void dispose() {
    super.dispose();
  }
}
