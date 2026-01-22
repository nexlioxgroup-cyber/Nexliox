// Crosspost View Screen
// FR-HIV1.17 - Crosspost View
import 'package:flutter/material.dart';

class HiveSphereCrosspostViewScreen extends StatefulWidget {
  final String postId;
  final String title;
  final String content;
  final String author;
  final String originalCommunity;
  final List<String> crosspostedTo;
  final int upvotes;
  final int downvotes;
  final int commentsCount;
  final DateTime timestamp;
  final List<String> crosspostSources;

  const HiveSphereCrosspostViewScreen({
    super.key,
    required this.postId,
    required this.title,
    required this.content,
    required this.author,
    required this.originalCommunity,
    required this.crosspostedTo,
    required this.upvotes,
    required this.downvotes,
    required this.commentsCount,
    required this.timestamp,
    required this.crosspostSources,
  });

  @override
  State<HiveSphereCrosspostViewScreen> createState() =>
      _HiveSphereCrosspostViewScreenState();
}

class _HiveSphereCrosspostViewScreenState
    extends State<HiveSphereCrosspostViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Crosspost'),
        actions: [
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: () {
              // TODO: Implement share functionality
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Original post info
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        CircleAvatar(
                          radius: 16,
                          backgroundColor: Colors.primaries[0],
                          child: Text(
                            widget.author[0],
                            style: const TextStyle(
                                fontSize: 12, color: Colors.white),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                widget.author,
                                style: const TextStyle(
                                    fontWeight: FontWeight.bold),
                              ),
                              Text(
                                'r/${widget.originalCommunity}',
                                style: TextStyle(
                                    fontSize: 12, color: Colors.grey[600]),
                              ),
                            ],
                          ),
                        ),
                        Text(
                          _formatTimeAgo(widget.timestamp),
                          style:
                              TextStyle(fontSize: 12, color: Colors.grey[600]),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      widget.title,
                      style: const TextStyle(
                          fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Text(widget.content),
                    const SizedBox(height: 12),
                    // Crosspost indicator
                    Container(
                      padding: const EdgeInsets.all(8.0),
                      decoration: BoxDecoration(
                        color: Colors.blue[50],
                        border: Border.all(color: Colors.blue),
                        borderRadius: BorderRadius.circular(4.0),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Crossposted from:',
                            style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Colors.blue),
                          ),
                          const SizedBox(height: 4),
                          ...widget.crosspostSources.map((source) => Padding(
                                padding: const EdgeInsets.only(bottom: 4.0),
                                child: Text(
                                  '• r/$source',
                                  style: const TextStyle(fontSize: 14),
                                ),
                              )),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),
                    // Communities it was crossposted to
                    Container(
                      padding: const EdgeInsets.all(8.0),
                      decoration: BoxDecoration(
                        color: Colors.green[50],
                        border: Border.all(color: Colors.green),
                        borderRadius: BorderRadius.circular(4.0),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Crossposted to:',
                            style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: Colors.green),
                          ),
                          const SizedBox(height: 4),
                          ...widget.crosspostedTo.map((community) => Padding(
                                padding: const EdgeInsets.only(bottom: 4.0),
                                child: Text(
                                  '• r/$community',
                                  style: const TextStyle(fontSize: 14),
                                ),
                              )),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    // Action buttons
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      children: [
                        _buildAction(
                            Icons.arrow_upward, '${widget.upvotes} Upvotes'),
                        _buildAction(Icons.arrow_downward,
                            '${widget.downvotes} Downvotes'),
                        _buildAction(
                            Icons.comment, '${widget.commentsCount} Comments'),
                        _buildAction(Icons.share, 'Share'),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 16),

            // Related crossposts
            const Text(
              'Related Crossposts',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),

            Expanded(
              child: ListView.builder(
                itemCount: widget.crosspostedTo.length,
                itemBuilder: (context, index) {
                  final community = widget.crosspostedTo[index];
                  return Card(
                    margin: const EdgeInsets.only(bottom: 8.0),
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: Colors
                            .primaries[(index + 1) % Colors.primaries.length],
                        child: Text(
                          community[0].toUpperCase(),
                          style: const TextStyle(color: Colors.white),
                        ),
                      ),
                      title: Text('r/$community'),
                      subtitle: const Text('View crossposted content'),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                      onTap: () {
                        // TODO: Navigate to the crossposted content in the specific community
                      },
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAction(IconData icon, String text) {
    return Expanded(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, size: 16),
          const SizedBox(width: 4),
          Text(text, style: const TextStyle(fontSize: 12)),
        ],
      ),
    );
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
