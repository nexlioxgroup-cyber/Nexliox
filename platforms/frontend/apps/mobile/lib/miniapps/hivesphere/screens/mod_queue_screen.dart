// Mod Queue Screen
// FR-HIV1.40 - Mod Queue
import 'package:flutter/material.dart';

class HiveSphereModQueueScreen extends StatefulWidget {
  const HiveSphereModQueueScreen({super.key});

  @override
  State<HiveSphereModQueueScreen> createState() =>
      _HiveSphereModQueueScreenState();
}

class _HiveSphereModQueueScreenState extends State<HiveSphereModQueueScreen> {
  final List<ModQueueItem> _queueItems = [
    ModQueueItem(
      id: '1',
      type: QueueItemType.post,
      title: 'Controversial topic discussion',
      content:
          'This post has received several reports for potentially breaking community rules.',
      author: 'User123',
      community: 'Technology',
      timestamp: DateTime.now().subtract(const Duration(minutes: 10)),
      reports: 3,
      reportReasons: ['Rule violation', 'Misinformation'],
    ),
    ModQueueItem(
      id: '2',
      type: QueueItemType.comment,
      title: 'Offensive comment',
      content:
          'This comment contains language that might be considered offensive by community standards.',
      author: 'User456',
      community: 'General',
      timestamp: DateTime.now().subtract(const Duration(minutes: 25)),
      reports: 2,
      reportReasons: ['Harassment', 'Inappropriate content'],
    ),
    ModQueueItem(
      id: '3',
      type: QueueItemType.post,
      title: 'Potential spam',
      content:
          'This post appears to be promotional in nature without proper disclosure.',
      author: 'User789',
      community: 'Marketing',
      timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      reports: 1,
      reportReasons: ['Spam'],
    ),
    ModQueueItem(
      id: '4',
      type: QueueItemType.comment,
      title: 'Rule violation',
      content:
          'This comment directly violates community rule #3 about personal attacks.',
      author: 'User101',
      community: 'Debate',
      timestamp: DateTime.now().subtract(const Duration(hours: 2)),
      reports: 4,
      reportReasons: ['Personal attack', 'Rule violation'],
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mod Queue'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              if (value == 'settings') {
                // TODO: Navigate to queue settings
              } else if (value == 'filters') {
                // TODO: Apply filters
              }
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'settings',
                  child: Text('Queue Settings'),
                ),
                const PopupMenuItem<String>(
                  value: 'filters',
                  child: Text('Filters'),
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
            // Queue stats
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _buildStat('Total Items', _queueItems.length.toString()),
                  _buildStat(
                      'Posts',
                      _queueItems
                          .where((item) => item.type == QueueItemType.post)
                          .length
                          .toString()),
                  _buildStat(
                      'Comments',
                      _queueItems
                          .where((item) => item.type == QueueItemType.comment)
                          .length
                          .toString()),
                ],
              ),
            ),

            const SizedBox(height: 16),

            // Queue items
            Expanded(
              child: RefreshIndicator(
                onRefresh: () async {
                  // TODO: Refresh queue
                },
                child: ListView.builder(
                  itemCount: _queueItems.length,
                  itemBuilder: (context, index) {
                    final item = _queueItems[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(vertical: 4.0),
                      child: ExpansionTile(
                        leading: CircleAvatar(
                          backgroundColor: item.type == QueueItemType.post
                              ? Colors.blue
                              : Colors.orange,
                          child: Icon(
                            item.type == QueueItemType.post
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
                              ],
                            ),
                          ],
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
                                      child: ElevatedButton.icon(
                                        onPressed: () {
                                          _approveItem(item);
                                        },
                                        icon: const Icon(Icons.check, size: 16),
                                        label: const Text('Approve'),
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor: Colors.green,
                                          foregroundColor: Colors.white,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          _removeItem(item);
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
                                          _banUser(item);
                                        },
                                        icon: const Icon(Icons.block, size: 16),
                                        label: const Text('Ban'),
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

  void _approveItem(ModQueueItem item) {
    setState(() {
      _queueItems.remove(item);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Item "${item.title}" approved and removed from queue'),
        action: SnackBarAction(
          label: 'Undo',
          onPressed: () {
            setState(() {
              _queueItems.insert(0, item);
            });
          },
        ),
      ),
    );
  }

  void _removeItem(ModQueueItem item) {
    setState(() {
      _queueItems.remove(item);
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Item "${item.title}" removed from community'),
        action: SnackBarAction(
          label: 'Undo',
          onPressed: () {
            setState(() {
              _queueItems.insert(0, item);
            });
          },
        ),
      ),
    );
  }

  void _banUser(ModQueueItem item) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Ban User'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Ban user "${item.author}"?'),
              const SizedBox(height: 8),
              const Text('Reason:'),
              const SizedBox(height: 4),
              Text(item.reportReasons.join(', ')),
              const SizedBox(height: 12),
              const Text('Ban duration:'),
              const SizedBox(height: 4),
              DropdownButtonFormField<String>(
                initialValue: '24h',
                decoration: const InputDecoration(
                  border: OutlineInputBorder(),
                ),
                items: const [
                  DropdownMenuItem(
                    value: '24h',
                    child: Text('24 hours'),
                  ),
                  DropdownMenuItem(
                    value: '7d',
                    child: Text('7 days'),
                  ),
                  DropdownMenuItem(
                    value: '30d',
                    child: Text('30 days'),
                  ),
                  DropdownMenuItem(
                    value: 'permanent',
                    child: Text('Permanent'),
                  ),
                ],
                onChanged: (value) {},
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
                setState(() {
                  _queueItems.remove(item);
                });
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('User "${item.author}" banned'),
                  ),
                );
              },
              child: const Text('Ban User'),
            ),
          ],
        );
      },
    );
  }
}

enum QueueItemType { post, comment }

class ModQueueItem {
  final String id;
  final QueueItemType type;
  final String title;
  final String content;
  final String author;
  final String community;
  final DateTime timestamp;
  final int reports;
  final List<String> reportReasons;

  ModQueueItem({
    required this.id,
    required this.type,
    required this.title,
    required this.content,
    required this.author,
    required this.community,
    required this.timestamp,
    required this.reports,
    required this.reportReasons,
  });
}
