// Comment Thread View Screen
// FR-HIV1.14 - Comment Thread View
import 'package:flutter/material.dart';

class HiveSphereCommentThreadScreen extends StatefulWidget {
  final String postId;
  final String postTitle;
  final String postContent;

  const HiveSphereCommentThreadScreen({
    super.key,
    required this.postId,
    required this.postTitle,
    required this.postContent,
  });

  @override
  State<HiveSphereCommentThreadScreen> createState() =>
      _HiveSphereCommentThreadScreenState();
}

class _HiveSphereCommentThreadScreenState
    extends State<HiveSphereCommentThreadScreen> {
  final _commentController = TextEditingController();
  bool _isLoading = false;
  List<Comment> _comments = [];
  String _sortOption = 'Best';

  @override
  void initState() {
    super.initState();
    _loadComments();
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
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
        author: 'User1',
        content:
            'This is a great post! I really enjoyed reading it and learned a lot from the insights shared.',
        upvotes: 24,
        downvotes: 2,
        timestamp: '2 hours ago',
        replies: [
          Comment(
            id: '1-1',
            author: 'User2',
            content: 'I agree! The points made here are very valid.',
            upvotes: 8,
            downvotes: 0,
            timestamp: '1 hour ago',
            replies: [],
          ),
          Comment(
            id: '1-2',
            author: 'User3',
            content: 'I have a different perspective on this topic...',
            upvotes: 3,
            downvotes: 1,
            timestamp: '45 minutes ago',
            replies: [
              Comment(
                id: '1-2-1',
                author: 'User1',
                content:
                    'Thanks for sharing your view. I appreciate the different perspective.',
                upvotes: 2,
                downvotes: 0,
                timestamp: '30 minutes ago',
                replies: [],
              ),
            ],
          ),
        ],
      ),
      Comment(
        id: '2',
        author: 'User4',
        content:
            'I have some concerns about the approach mentioned in this post...',
        upvotes: 5,
        downvotes: 8,
        timestamp: '3 hours ago',
        replies: [],
      ),
    ];

    setState(() {
      _isLoading = false;
    });
  }

  Future<void> _postComment() async {
    if (_commentController.text.trim().isEmpty) return;

    setState(() {
      _isLoading = true;
    });

    // Simulate API call
    await Future.delayed(const Duration(seconds: 1));

    // Add new comment to the list
    _comments.insert(
        0,
        Comment(
          id: (DateTime.now().millisecondsSinceEpoch).toString(),
          author: 'CurrentUser',
          content: _commentController.text,
          upvotes: 0,
          downvotes: 0,
          timestamp: 'Just now',
          replies: [],
        ));

    _commentController.clear();

    setState(() {
      _isLoading = false;
    });

    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Comment posted successfully!')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Comments'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              setState(() {
                _sortOption = value;
              });
              // TODO: Implement sorting
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'Best',
                  child: Text('Best'),
                ),
                const PopupMenuItem<String>(
                  value: 'Top',
                  child: Text('Top'),
                ),
                const PopupMenuItem<String>(
                  value: 'New',
                  child: Text('New'),
                ),
                const PopupMenuItem<String>(
                  value: 'Controversial',
                  child: Text('Controversial'),
                ),
              ];
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Post preview
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Colors.grey[100],
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.postTitle,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  widget.postContent,
                  style: const TextStyle(fontSize: 14),
                ),
              ],
            ),
          ),

          // Sort indicator
          Container(
            padding:
                const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Row(
              children: [
                const Text('Sorted by: '),
                Text(
                  _sortOption,
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
              ],
            ),
          ),

          // Comments list
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : RefreshIndicator(
                    onRefresh: _loadComments,
                    child: ListView.builder(
                      itemCount: _comments.length + 1, // +1 for the input field
                      itemBuilder: (context, index) {
                        if (index == _comments.length) {
                          // Input field at the bottom
                          return Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: _commentController,
                                    decoration: const InputDecoration(
                                      hintText: 'Write a comment...',
                                      border: OutlineInputBorder(),
                                    ),
                                    maxLines: 3,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                ElevatedButton(
                                  onPressed: _postComment,
                                  child: const Icon(Icons.send),
                                ),
                              ],
                            ),
                          );
                        }

                        return _buildCommentTree(_comments[index], depth: 0);
                      },
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildCommentTree(Comment comment, {int depth = 0}) {
    return Column(
      children: [
        _buildCommentCard(comment, depth: depth),
        ...comment.replies
            .map((reply) => _buildCommentTree(reply, depth: depth + 1)),
      ],
    );
  }

  Widget _buildCommentCard(Comment comment, {int depth = 0}) {
    return Card(
      margin: EdgeInsets.fromLTRB(16.0 + (depth * 16.0), 8.0, 16.0, 8.0),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  radius: 12,
                  backgroundColor:
                      Colors.primaries[depth % Colors.primaries.length],
                  child: Text(
                    comment.author[0],
                    style: const TextStyle(fontSize: 12, color: Colors.white),
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  comment.author,
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                const SizedBox(width: 8),
                Text(
                  comment.timestamp,
                  style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(comment.content),
            const SizedBox(height: 8),
            Row(
              children: [
                IconButton(
                  icon: const Icon(Icons.arrow_upward),
                  onPressed: () {
                    // TODO: Implement upvote
                  },
                  iconSize: 18,
                  padding: EdgeInsets.zero,
                ),
                Text(
                  '${comment.upvotes - comment.downvotes}',
                  style: const TextStyle(fontSize: 12),
                ),
                IconButton(
                  icon: const Icon(Icons.arrow_downward),
                  onPressed: () {
                    // TODO: Implement downvote
                  },
                  iconSize: 18,
                  padding: EdgeInsets.zero,
                ),
                const SizedBox(width: 8),
                IconButton(
                  icon: const Icon(Icons.reply),
                  onPressed: () {
                    // TODO: Implement reply
                  },
                  iconSize: 18,
                  padding: EdgeInsets.zero,
                ),
                const Text('Reply', style: TextStyle(fontSize: 12)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class Comment {
  final String id;
  final String author;
  final String content;
  final int upvotes;
  final int downvotes;
  final String timestamp;
  final List<Comment> replies;

  Comment({
    required this.id,
    required this.author,
    required this.content,
    required this.upvotes,
    required this.downvotes,
    required this.timestamp,
    required this.replies,
  });
}
