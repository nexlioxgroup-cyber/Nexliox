// Moderator Dashboard Screen
// FR-HIV1.39 - Moderator Dashboard
import 'package:flutter/material.dart';

class HiveSphereModeratorDashboardScreen extends StatefulWidget {
  final String communityName;

  const HiveSphereModeratorDashboardScreen({
    super.key,
    required this.communityName,
  });

  @override
  State<HiveSphereModeratorDashboardScreen> createState() =>
      _HiveSphereModeratorDashboardScreenState();
}

class _HiveSphereModeratorDashboardScreenState
    extends State<HiveSphereModeratorDashboardScreen> {
  final int _pendingPosts = 12;
  final int _pendingComments = 5;
  final int _reports = 8;
  final int _bannedUsers = 4;

  final List<ActivityItem> _recentActivities = [
    ActivityItem(
      id: '1',
      type: 'Post approved',
      description: 'Post "Interesting topic" approved by User1',
      timestamp: DateTime.now().subtract(const Duration(minutes: 15)),
      moderator: 'You',
    ),
    ActivityItem(
      id: '2',
      type: 'User banned',
      description: 'User "Spammer123" banned for spam',
      timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      moderator: 'Moderator2',
    ),
    ActivityItem(
      id: '3',
      type: 'Rule updated',
      description: 'Rule "No spam" updated',
      timestamp: DateTime.now().subtract(const Duration(hours: 2)),
      moderator: 'Moderator1',
    ),
    ActivityItem(
      id: '4',
      type: 'Comment removed',
      description: 'Comment removed for breaking rules',
      timestamp: DateTime.now().subtract(const Duration(hours: 3)),
      moderator: 'You',
    ),
    ActivityItem(
      id: '5',
      type: 'Report resolved',
      description: 'Report on post "Controversial topic" resolved',
      timestamp: DateTime.now().subtract(const Duration(hours: 4)),
      moderator: 'Moderator3',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Moderator Dashboard - r/${widget.communityName}'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              if (value == 'settings') {
                // TODO: Navigate to moderator settings
              } else if (value == 'analytics') {
                // TODO: Navigate to analytics
              }
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'settings',
                  child: Text('Moderator Settings'),
                ),
                const PopupMenuItem<String>(
                  value: 'analytics',
                  child: Text('Analytics'),
                ),
              ];
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Quick stats
            const Text(
              'Quick Stats',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            GridView.count(
              crossAxisCount: 2,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: [
                _buildStatCard(
                  'Pending Posts',
                  '$_pendingPosts',
                  Icons.feed,
                  Colors.blue,
                  () {
                    // TODO: Navigate to pending posts
                  },
                ),
                _buildStatCard(
                  'Pending Comments',
                  '$_pendingComments',
                  Icons.comment,
                  Colors.orange,
                  () {
                    // TODO: Navigate to pending comments
                  },
                ),
                _buildStatCard(
                  'Reports',
                  '$_reports',
                  Icons.flag,
                  Colors.red,
                  () {
                    // TODO: Navigate to reports
                  },
                ),
                _buildStatCard(
                  'Banned Users',
                  '$_bannedUsers',
                  Icons.block,
                  Colors.grey,
                  () {
                    // TODO: Navigate to banned users
                  },
                ),
              ],
            ),

            const SizedBox(height: 24),

            // Recent activities
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Recent Activities',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                ),
                TextButton(
                  onPressed: () {
                    // TODO: View all activities
                  },
                  child: const Text('View All'),
                ),
              ],
            ),
            const SizedBox(height: 12),

            Expanded(
              child: ListView.builder(
                itemCount: _recentActivities.length,
                itemBuilder: (context, index) {
                  final activity = _recentActivities[index];
                  return Card(
                    child: ListTile(
                      leading: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: _getActivityColor(activity.type),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Icon(
                          _getActivityIcon(activity.type),
                          color: Colors.white,
                        ),
                      ),
                      title: Text(
                        activity.type,
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(activity.description),
                          const SizedBox(height: 4),
                          Text(
                            '${_formatTimeAgo(activity.timestamp)} • by ${activity.moderator}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey[600],
                            ),
                          ),
                        ],
                      ),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {
          _showModerationActions();
        },
        icon: const Icon(Icons.add),
        label: const Text('Moderate'),
      ),
    );
  }

  Widget _buildStatCard(String title, String value, IconData icon, Color color,
      VoidCallback onTap) {
    return Card(
      child: InkWell(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.all(16.0),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: color.withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(icon, color: color),
                  ),
                  const Spacer(),
                  Text(
                    value,
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                title,
                style: const TextStyle(fontSize: 14),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showModerationActions() {
    showModalBottomSheet(
      context: context,
      builder: (BuildContext context) {
        return Container(
          padding: const EdgeInsets.all(16.0),
          child: Wrap(
            children: [
              ListTile(
                leading: const Icon(Icons.flag, color: Colors.red),
                title: const Text('View Reports'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to reports
                },
              ),
              ListTile(
                leading: const Icon(Icons.feed, color: Colors.blue),
                title: const Text('Pending Posts'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to pending posts
                },
              ),
              ListTile(
                leading: const Icon(Icons.comment, color: Colors.orange),
                title: const Text('Pending Comments'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to pending comments
                },
              ),
              ListTile(
                leading: const Icon(Icons.people, color: Colors.green),
                title: const Text('Manage Moderators'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to moderator management
                },
              ),
              ListTile(
                leading: const Icon(Icons.block, color: Colors.grey),
                title: const Text('Banned Users'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to banned users
                },
              ),
              ListTile(
                leading: const Icon(Icons.rule, color: Colors.purple),
                title: const Text('Manage Rules'),
                onTap: () {
                  Navigator.pop(context);
                  // TODO: Navigate to rule management
                },
              ),
            ],
          ),
        );
      },
    );
  }

  Color _getActivityColor(String type) {
    switch (type) {
      case 'Post approved':
        return Colors.green;
      case 'User banned':
        return Colors.red;
      case 'Rule updated':
        return Colors.blue;
      case 'Comment removed':
        return Colors.orange;
      case 'Report resolved':
        return Colors.purple;
      default:
        return Colors.grey;
    }
  }

  IconData _getActivityIcon(String type) {
    switch (type) {
      case 'Post approved':
        return Icons.check;
      case 'User banned':
        return Icons.block;
      case 'Rule updated':
        return Icons.rule;
      case 'Comment removed':
        return Icons.delete;
      case 'Report resolved':
        return Icons.flag;
      default:
        return Icons.info;
    }
  }

  String _formatTimeAgo(DateTime dateTime) {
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

class ActivityItem {
  final String id;
  final String type;
  final String description;
  final DateTime timestamp;
  final String moderator;

  ActivityItem({
    required this.id,
    required this.type,
    required this.description,
    required this.timestamp,
    required this.moderator,
  });
}
