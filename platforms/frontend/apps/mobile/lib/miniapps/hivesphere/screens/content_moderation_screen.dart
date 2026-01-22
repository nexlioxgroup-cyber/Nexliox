// Content Moderation Screen
// FR-HIV1.42 - Content Moderation
import 'package:flutter/material.dart';

class HiveSphereContentModerationScreen extends StatefulWidget {
  const HiveSphereContentModerationScreen({super.key});

  @override
  State<HiveSphereContentModerationScreen> createState() =>
      _HiveSphereContentModerationScreenState();
}

class _HiveSphereContentModerationScreenState
    extends State<HiveSphereContentModerationScreen> {
  List<ModerationItem> get _moderationItems => [
        ModerationItem(
          id: '1',
          type: ContentType.post,
          title: 'Controversial political discussion',
          content:
              'This post contains potentially misleading information about recent political events.',
          author: 'User123',
          community: 'Politics',
          timestamp: DateTime.now().subtract(const Duration(hours: 2)),
          status: ModerationStatus.pending,
          reports: 5,
          reportReasons: ['Misinformation', 'Rule violation'],
          priority: ContentPriority.high,
        ),
        ModerationItem(
          id: '2',
          type: ContentType.comment,
          title: 'Offensive language',
          content:
              'This comment contains language that could be considered offensive to other users.',
          author: 'User456',
          community: 'General',
          timestamp: DateTime.now().subtract(const Duration(hours: 5)),
          status: ModerationStatus.pending,
          reports: 3,
          reportReasons: ['Harassment', 'Inappropriate content'],
          priority: ContentPriority.medium,
        ),
        ModerationItem(
          id: '3',
          type: ContentType.post,
          title: 'Potential spam',
          content:
              'This post appears to be promotional without proper disclosure.',
          author: 'User789',
          community: 'Marketing',
          timestamp: DateTime.now().subtract(const Duration(hours: 8)),
          status: ModerationStatus.approved,
          reports: 1,
          reportReasons: ['Spam'],
          priority: ContentPriority.low,
        ),
        ModerationItem(
          id: '4',
          type: ContentType.comment,
          title: 'Personal attack',
          content:
              'This comment directly attacks another user personally rather than addressing their argument.',
          author: 'User101',
          community: 'Debate',
          timestamp: DateTime.now().subtract(const Duration(hours: 12)),
          status: ModerationStatus.removed,
          reports: 7,
          reportReasons: ['Personal attack', 'Harassment'],
          priority: ContentPriority.high,
        ),
      ];

  String _filterStatus = 'All';
  String _filterPriority = 'All';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Content Moderation'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              if (value == 'settings') {
                // TODO: Navigate to moderation settings
              } else if (value == 'reports') {
                // TODO: Navigate to reports overview
              }
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'settings',
                  child: Text('Moderation Settings'),
                ),
                const PopupMenuItem<String>(
                  value: 'reports',
                  child: Text('Reports Overview'),
                ),
              ];
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(8.0),
        child: Column(
          children: [
            // Filters
            Container(
              padding: const EdgeInsets.all(8.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: 'Status',
                        border: OutlineInputBorder(),
                      ),
                      initialValue: _filterStatus,
                      items: [
                        'All',
                        'Pending',
                        'Approved',
                        'Removed',
                        'Auto-approved'
                      ]
                          .map((status) => DropdownMenuItem(
                                value: status,
                                child: Text(status),
                              ))
                          .toList(),
                      onChanged: (value) {
                        setState(() {
                          _filterStatus = value!;
                        });
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      decoration: const InputDecoration(
                        labelText: 'Priority',
                        border: OutlineInputBorder(),
                      ),
                      initialValue: _filterPriority,
                      items: ['All', 'Low', 'Medium', 'High', 'Critical']
                          .map((priority) => DropdownMenuItem(
                                value: priority,
                                child: Text(priority),
                              ))
                          .toList(),
                      onChanged: (value) {
                        setState(() {
                          _filterPriority = value!;
                        });
                      },
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Stats
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _buildStat(
                      'Pending',
                      _moderationItems
                          .where(
                              (item) => item.status == ModerationStatus.pending)
                          .length
                          .toString()),
                  _buildStat(
                      'Reports',
                      _moderationItems
                          .fold(0, (sum, item) => sum + item.reports)
                          .toString()),
                  _buildStat(
                      'High Priority',
                      _moderationItems
                          .where(
                              (item) => item.priority == ContentPriority.high)
                          .length
                          .toString()),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Content list
            Expanded(
              child: RefreshIndicator(
                onRefresh: () async {
                  // TODO: Refresh content list
                },
                child: ListView.builder(
                  itemCount: _moderationItems.length,
                  itemBuilder: (context, index) {
                    final item = _moderationItems[index];

                    // Apply filters
                    if (_filterStatus != 'All' &&
                        _getStatusText(item.status) != _filterStatus) {
                      return Container();
                    }

                    if (_filterPriority != 'All' &&
                        _getPriorityText(item.priority) != _filterPriority) {
                      return Container();
                    }

                    return Card(
                      margin: const EdgeInsets.symmetric(vertical: 4.0),
                      child: ExpansionTile(
                        leading: CircleAvatar(
                          backgroundColor: _getPriorityColor(item.priority),
                          child: Icon(
                            item.type == ContentType.post
                                ? Icons.feed
                                : Icons.comment,
                            color: Colors.white,
                          ),
                        ),
                        title: Text(
                          item.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        subtitle: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'by ${item.author} • r/${item.community}',
                              style: TextStyle(
                                fontSize: 12,
                                color: Colors.grey[600],
                              ),
                            ),
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Icon(
                                  Icons.flag,
                                  size: 14,
                                  color: Colors.red[400],
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  '${item.reports} reports',
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: Colors.red,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 6,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: _getStatusColor(item.status),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    _getStatusText(item.status),
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 10,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                        trailing: Text(
                          _getPriorityText(item.priority),
                          style: TextStyle(
                            fontSize: 12,
                            color: _getPriorityColor(item.priority),
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        children: [
                          Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.content,
                                  style: const TextStyle(fontSize: 14),
                                ),
                                const SizedBox(height: 12),
                                if (item.reportReasons.isNotEmpty) ...[
                                  const Text(
                                    'Report Reasons:',
                                    style: TextStyle(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 14,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  ...item.reportReasons.map((reason) => Padding(
                                        padding:
                                            const EdgeInsets.only(bottom: 4.0),
                                        child: Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 8,
                                            vertical: 4,
                                          ),
                                          decoration: BoxDecoration(
                                            color: Colors.red[50],
                                            borderRadius:
                                                BorderRadius.circular(4),
                                            border:
                                                Border.all(color: Colors.red),
                                          ),
                                          child: Text(
                                            reason,
                                            style: const TextStyle(
                                              color: Colors.red,
                                              fontSize: 12,
                                            ),
                                          ),
                                        ),
                                      )),
                                ],
                                const SizedBox(height: 16),
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceEvenly,
                                  children: [
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _approveContent(item);
                                        },
                                        icon: const Icon(Icons.check, size: 16),
                                        label: const Text('Approve'),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.green,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _removeContent(item);
                                        },
                                        icon:
                                            const Icon(Icons.delete, size: 16),
                                        label: const Text('Remove'),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.red,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _escalateContent(item);
                                        },
                                        icon:
                                            const Icon(Icons.warning, size: 16),
                                        label: const Text('Escalate'),
                                        style: OutlinedButton.styleFrom(
                                          foregroundColor: Colors.orange,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStat(String label, String value) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  Color _getPriorityColor(ContentPriority priority) {
    switch (priority) {
      case ContentPriority.low:
        return Colors.green;
      case ContentPriority.medium:
        return Colors.orange;
      case ContentPriority.high:
        return Colors.red;
      case ContentPriority.critical:
        return Colors.purple;
    }
  }

  String _getPriorityText(ContentPriority priority) {
    switch (priority) {
      case ContentPriority.low:
        return 'Low';
      case ContentPriority.medium:
        return 'Medium';
      case ContentPriority.high:
        return 'High';
      case ContentPriority.critical:
        return 'Critical';
    }
  }

  Color _getStatusColor(ModerationStatus status) {
    switch (status) {
      case ModerationStatus.pending:
        return Colors.grey;
      case ModerationStatus.approved:
        return Colors.green;
      case ModerationStatus.removed:
        return Colors.red;
      case ModerationStatus.autoApproved:
        return Colors.blue;
    }
  }

  String _getStatusText(ModerationStatus status) {
    switch (status) {
      case ModerationStatus.pending:
        return 'Pending';
      case ModerationStatus.approved:
        return 'Approved';
      case ModerationStatus.removed:
        return 'Removed';
      case ModerationStatus.autoApproved:
        return 'Auto-approved';
    }
  }

  void _approveContent(ModerationItem item) {
    setState(() {
      item.status = ModerationStatus.approved;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Content "${item.title}" approved'),
      ),
    );
  }

  void _removeContent(ModerationItem item) {
    setState(() {
      item.status = ModerationStatus.removed;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Content "${item.title}" removed'),
      ),
    );
  }

  void _escalateContent(ModerationItem item) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Escalate Content'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Escalate "${item.title}" to senior moderators?'),
              const SizedBox(height: 8),
              const Text('Reason for escalation:'),
              const SizedBox(height: 4),
              const TextField(
                maxLines: 3,
                decoration: InputDecoration(
                  hintText: 'Enter reason for escalation...',
                  border: OutlineInputBorder(),
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                Navigator.of(context).pop();
                // TODO: Implement escalation logic
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Content "${item.title}" escalated'),
                  ),
                );
              },
              child: const Text('Escalate'),
            ),
          ],
        );
      },
    );
  }
}

enum ContentType { post, comment }

enum ModerationStatus { pending, approved, removed, autoApproved }

enum ContentPriority { low, medium, high, critical }

class ModerationItem {
  final String id;
  final ContentType type;
  final String title;
  final String content;
  final String author;
  final String community;
  final DateTime timestamp;
  ModerationStatus status;
  final int reports;
  final List<String> reportReasons;
  final ContentPriority priority;

  ModerationItem({
    required this.id,
    required this.type,
    required this.title,
    required this.content,
    required this.author,
    required this.community,
    required this.timestamp,
    required this.status,
    required this.reports,
    required this.reportReasons,
    required this.priority,
  });
}
