// Hashtag/Topic Page Screen
// FR-HIV1.28 - Hashtag/Topic Page
import 'package:flutter/material.dart';

class HiveSphereHashtagTopicScreen extends StatefulWidget {
  final String topicName;
  final String topicType; // 'hashtag' or 'topic'

  const HiveSphereHashtagTopicScreen({
    super.key,
    required this.topicName,
    required this.topicType,
  });

  @override
  State<HiveSphereHashtagTopicScreen> createState() =>
      _HiveSphereHashtagTopicScreenState();
}

class _HiveSphereHashtagTopicScreenState
    extends State<HiveSphereHashtagTopicScreen> {
  List<Post> _posts = [];
  bool _isLoading = true;
  String _sortOption = 'Top';
  int _followers = 12543;
  bool _isFollowing = false;

  @override
  void initState() {
    super.initState();
    _loadPosts();
  }

  Future<void> _loadPosts() async {
    setState(() {
      _isLoading = true;
    });

    // Simulate API call
    await Future.delayed(const Duration(seconds: 1));

    // Mock data
    _posts = [
      Post(
        id: '1',
        author: 'User1',
        community: 'Technology',
        title: 'Interesting topic about #${widget.topicName}',
        content:
            'This is a post that discusses the topic of ${widget.topicName}. There are many interesting aspects to explore here.',
        upvotes: 42,
        downvotes: 3,
        commentsCount: 8,
        timestamp: DateTime.now().subtract(const Duration(hours: 2)),
        tags: [widget.topicName],
      ),
      Post(
        id: '2',
        author: 'User2',
        community: 'Science',
        title: 'Another perspective on #${widget.topicName}',
        content:
            'Here is another take on the ${widget.topicName} topic that provides additional insights.',
        upvotes: 28,
        downvotes: 1,
        commentsCount: 5,
        timestamp: DateTime.now().subtract(const Duration(hours: 5)),
        tags: [widget.topicName],
      ),
      Post(
        id: '3',
        author: 'User3',
        community: 'Education',
        title: 'Educational content about #${widget.topicName}',
        content:
            'This post aims to educate about the ${widget.topicName} topic with examples and explanations.',
        upvotes: 67,
        downvotes: 0,
        commentsCount: 12,
        timestamp: DateTime.now().subtract(const Duration(hours: 8)),
        tags: [widget.topicName],
      ),
    ];

    setState(() {
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('#${widget.topicName}'),
        actions: [
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: () {
              // TODO: Implement share functionality
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Topic header
          Container(
            padding: const EdgeInsets.all(16.0),
            color: Colors.grey[100],
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8.0),
                      decoration: BoxDecoration(
                        color: Colors.blue,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '#${widget.topicName}',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    const Spacer(),
                    ElevatedButton.icon(
                      onPressed: () {
                        setState(() {
                          _isFollowing = !_isFollowing;
                          if (_isFollowing) {
                            _followers++;
                          } else {
                            _followers--;
                          }
                        });
                      },
                      icon: Icon(
                        _isFollowing ? Icons.check : Icons.add,
                        size: 16,
                      ),
                      label: Text(_isFollowing ? 'Following' : 'Follow'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  '$_followers followers',
                  style: TextStyle(color: Colors.grey[600]),
                ),
                const SizedBox(height: 8),
                Text(
                  'Posts about ${widget.topicName} from across the HiveSphere network',
                  style: TextStyle(color: Colors.grey[700]),
                ),
              ],
            ),
          ),

          const SizedBox(height: 8),

          // Sort options
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              children: [
                const Text('Sort by:'),
                const Spacer(),
                PopupMenuButton<String>(
                  initialValue: _sortOption,
                  onSelected: (String value) {
                    setState(() {
                      _sortOption = value;
                    });
                    // TODO: Implement sorting
                  },
                  itemBuilder: (BuildContext context) {
                    return [
                      const PopupMenuItem<String>(
                        value: 'Top',
                        child: Text('Top'),
                      ),
                      const PopupMenuItem<String>(
                        value: 'New',
                        child: Text('New'),
                      ),
                      const PopupMenuItem<String>(
                        value: 'Hot',
                        child: Text('Hot'),
                      ),
                      const PopupMenuItem<String>(
                        value: 'Controversial',
                        child: Text('Controversial'),
                      ),
                    ];
                  },
                  child: Row(
                    children: [
                      Text(_sortOption),
                      const Icon(Icons.arrow_drop_down),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 8),

          // Posts list
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : RefreshIndicator(
                    onRefresh: _loadPosts,
                    child: ListView.builder(
                      itemCount: _posts.length,
                      itemBuilder: (context, index) {
                        final post = _posts[index];
                        return Card(
                          margin: const EdgeInsets.symmetric(
                              horizontal: 16.0, vertical: 4.0),
                          child: ListTile(
                            contentPadding: const EdgeInsets.all(16.0),
                            leading: CircleAvatar(
                              backgroundColor: Colors
                                  .primaries[index % Colors.primaries.length],
                              child: Text(
                                post.author[0],
                                style: const TextStyle(color: Colors.white),
                              ),
                            ),
                            title: Row(
                              children: [
                                Text(
                                  post.author,
                                  style: const TextStyle(
                                      fontWeight: FontWeight.bold),
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  '• r/${post.community}',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.grey[600],
                                  ),
                                ),
                                const Spacer(),
                                Text(
                                  _formatTimeAgo(post.timestamp),
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.grey[600],
                                  ),
                                ),
                              ],
                            ),
                            subtitle: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const SizedBox(height: 4),
                                Text(
                                  post.title,
                                  style: const TextStyle(
                                      fontWeight: FontWeight.w500),
                                ),
                                const SizedBox(height: 4),
                                Text(post.content),
                                const SizedBox(height: 8),
                                Wrap(
                                  spacing: 4,
                                  children: post.tags
                                      .map((tag) => Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 6,
                                              vertical: 2,
                                            ),
                                            decoration: BoxDecoration(
                                              color: Colors.blue[50],
                                              borderRadius:
                                                  BorderRadius.circular(12),
                                              border: Border.all(
                                                  color: Colors.blue),
                                            ),
                                            child: Text(
                                              '#$tag',
                                              style: const TextStyle(
                                                color: Colors.blue,
                                                fontSize: 12,
                                              ),
                                            ),
                                          ))
                                      .toList(),
                                ),
                              ],
                            ),
                            trailing: Column(
                              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                              children: [
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      Icons.arrow_upward,
                                      size: 16,
                                      color: Colors.grey[600],
                                    ),
                                    Text(
                                      '${post.upvotes - post.downvotes}',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey[600],
                                      ),
                                    ),
                                  ],
                                ),
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      Icons.comment,
                                      size: 16,
                                      color: Colors.grey[600],
                                    ),
                                    Text(
                                      '${post.commentsCount}',
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: Colors.grey[600],
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
          ),
        ],
      ),
    );
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m';
    } else {
      return 'Just now';
    }
  }
}

class Post {
  final String id;
  final String author;
  final String community;
  final String title;
  final String content;
  final int upvotes;
  final int downvotes;
  final int commentsCount;
  final DateTime timestamp;
  final List<String> tags;

  Post({
    required this.id,
    required this.author,
    required this.community,
    required this.title,
    required this.content,
    required this.upvotes,
    required this.downvotes,
    required this.commentsCount,
    required this.timestamp,
    required this.tags,
  });
}
