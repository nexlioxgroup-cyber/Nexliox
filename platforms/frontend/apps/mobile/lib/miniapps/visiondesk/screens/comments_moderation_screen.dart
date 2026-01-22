// Comments Moderation Screen
// FR-VIS1.7 - Comments Moderation Screen
import 'package:flutter/material.dart';

// Define Comment model
class Comment {
  final String id;
  final String author;
  final String content;
  final DateTime timestamp;
  final bool isApproved;
  final bool isFlagged;

  Comment({
    required this.id,
    required this.author,
    required this.content,
    required this.timestamp,
    required this.isApproved,
    required this.isFlagged,
  });
}

class VisionDeskCommentsModerationScreen extends StatefulWidget {
  const VisionDeskCommentsModerationScreen({super.key});

  @override
  State<VisionDeskCommentsModerationScreen> createState() =>
      _VisionDeskCommentsModerationScreenState();
}

class _VisionDeskCommentsModerationScreenState
    extends State<VisionDeskCommentsModerationScreen> {
  List<Comment> _comments = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadComments();
  }

  Future<void> _loadComments() async {
    setState(() {
      _isLoading = true;
    });

    // Simulate API call
    await Future.delayed(const Duration(seconds: 1));

    // Mock data
    _comments = [
      Comment(
        id: '1',
        author: 'User123',
        content: 'This is a great video! Thanks for sharing.',
        timestamp: DateTime.now().subtract(const Duration(hours: 2)),
        isApproved: true,
        isFlagged: false,
      ),
      Comment(
        id: '2',
        author: 'SpamBot',
        content: 'Check out my website for amazing deals!',
        timestamp: DateTime.now().subtract(const Duration(hours: 1)),
        isApproved: false,
        isFlagged: true,
      ),
      Comment(
        id: '3',
        author: 'Viewer456',
        content: 'Could you make a follow-up video on this topic?',
        timestamp: DateTime.now().subtract(const Duration(minutes: 30)),
        isApproved: true,
        isFlagged: false,
      ),
    ];

    setState(() {
      _isLoading = false;
    });
  }

  void _toggleApproval(int index) {
    setState(() {
      _comments[index] = Comment(
        id: _comments[index].id,
        author: _comments[index].author,
        content: _comments[index].content,
        timestamp: _comments[index].timestamp,
        isApproved: !_comments[index].isApproved,
        isFlagged: _comments[index].isFlagged,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Comments Moderation'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              padding: const EdgeInsets.all(16.0),
              itemCount: _comments.length,
              itemBuilder: (context, index) {
                final comment = _comments[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 16.0),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              comment.author,
                              style:
                                  const TextStyle(fontWeight: FontWeight.bold),
                            ),
                            Text(
                              '${comment.timestamp.hour}h ago',
                              style: TextStyle(color: Colors.grey[600]),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(comment.content),
                        const SizedBox(height: 12),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            if (comment.isFlagged)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8.0,
                                  vertical: 4.0,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.red.shade100,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'FLAGGED',
                                  style: TextStyle(color: Colors.red),
                                ),
                              ),
                            Row(
                              children: [
                                ElevatedButton(
                                  onPressed: () => _toggleApproval(index),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: comment.isApproved
                                        ? Colors.grey.shade300
                                        : Colors.green.shade300,
                                    foregroundColor: comment.isApproved
                                        ? Colors.black
                                        : Colors.white,
                                  ),
                                  child: Text(
                                    comment.isApproved ? 'Approved' : 'Approve',
                                  ),
                                ),
                                const SizedBox(width: 8),
                                ElevatedButton(
                                  onPressed: () {
                                    // Delete comment
                                    setState(() {
                                      _comments.removeAt(index);
                                    });
                                  },
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.red.shade300,
                                    foregroundColor: Colors.white,
                                  ),
                                  child: const Text('Delete'),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
