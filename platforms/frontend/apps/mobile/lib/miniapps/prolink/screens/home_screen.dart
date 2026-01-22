// Home (Feed) Screen
// FR-PRO1.1 - Home Screen
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../services/models.dart';

class ProLinkHomeScreen extends StatefulWidget {
  const ProLinkHomeScreen({super.key});

  @override
  State<ProLinkHomeScreen> createState() => _ProLinkHomeScreenState();
}

class _ProLinkHomeScreenState extends State<ProLinkHomeScreen> {
  final ProLinkApiService _apiService = ProLinkApiService();
  List<Post> _posts = [];
  bool _isLoading = true;
  int _currentTab = 0;

  @override
  void initState() {
    super.initState();
    _loadHomeFeed();
  }

  Future<void> _loadHomeFeed() async {
    try {
      setState(() {
        _isLoading = true;
      });

      final posts = _currentTab == 0
          ? await _apiService.getHomeFeed()
          : await _apiService.getNetworkFeed();

      setState(() {
        _posts = posts;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _posts = [];
        _isLoading = false;
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Error loading feed: \$e'),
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
        title: const Text('ProLink Home'),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search
            },
          ),
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              // Navigate to notifications
            },
          ),
          IconButton(
            icon: const Icon(Icons.account_circle),
            onPressed: () {
              // Navigate to profile
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Tabs for Feed and Network
          SizedBox(
            height: 50,
            child: TabBar(
              labelColor: Theme.of(context).primaryColor,
              unselectedLabelColor: Colors.grey,
              indicatorColor: Theme.of(context).primaryColor,
              tabs: const [
                Tab(text: 'Feed'),
                Tab(text: 'Network'),
              ],
              onTap: (index) {
                setState(() {
                  _currentTab = index;
                });
                _loadHomeFeed();
              },
            ),
          ),
          // Posts list
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : RefreshIndicator(
                    onRefresh: _loadHomeFeed,
                    child: ListView.builder(
                      itemCount: _posts.length,
                      itemBuilder: (context, index) {
                        final post = _posts[index];
                        return _buildPostCard(post);
                      },
                    ),
                  ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Navigate to create post
        },
        child: const Icon(Icons.edit),
      ),
    );
  }

  Widget _buildPostCard(Post post) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Post header
            Row(
              children: [
                CircleAvatar(
                  backgroundImage: NetworkImage(post.authorAvatar),
                  radius: 20,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        post.authorName,
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                      ),
                      Text(
                        post.timestamp,
                        style: TextStyle(
                          color: Colors.grey[600],
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.more_horiz),
                  onPressed: () {
                    // Show options menu
                  },
                ),
              ],
            ),
            const SizedBox(height: 8),
            // Post content
            Text(
              post.content,
              style: const TextStyle(fontSize: 14),
            ),
            const SizedBox(height: 12),
            // Post image if exists
            if (post.imageUrl != null)
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: Image.network(
                  post.imageUrl!,
                  fit: BoxFit.cover,
                  width: double.infinity,
                  height: 200,
                  loadingBuilder: (context, child, loadingProgress) {
                    if (loadingProgress == null) return child;
                    return const SizedBox(
                      height: 200,
                      child: Center(child: CircularProgressIndicator()),
                    );
                  },
                  errorBuilder: (context, error, stackTrace) {
                    return Container(
                      height: 200,
                      color: Colors.grey[300],
                      child: const Center(child: Icon(Icons.error)),
                    );
                  },
                ),
              ),
            const SizedBox(height: 12),
            // Post actions
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildAction(Icons.thumb_up_alt_outlined, post.likes.toString(),
                    () {
                  _toggleLike(post.id, !post.isLiked);
                }, color: post.isLiked ? Colors.blue : null),
                _buildAction(
                    Icons.chat_bubble_outline, post.comments.toString(), () {
                  // Navigate to comments
                }),
                _buildAction(Icons.share, post.shares.toString(), () {
                  _toggleShare(post.id, !post.isShared);
                }, color: post.isShared ? Colors.green : null),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAction(IconData icon, String text, VoidCallback onPressed,
      {Color? color}) {
    return TextButton.icon(
      onPressed: onPressed,
      icon: Icon(icon, color: color),
      label: Text(
        text,
        style: TextStyle(color: color),
      ),
    );
  }

  void _toggleLike(String postId, bool isLiked) async {
    final postIndex = _posts.indexWhere((post) => post.id == postId);
    if (postIndex == -1) return;

    setState(() {
      _posts[postIndex] = _posts[postIndex].copyWith(
        isLiked: isLiked,
        likes:
            isLiked ? _posts[postIndex].likes + 1 : _posts[postIndex].likes - 1,
      );
    });

    try {
      await _apiService.toggleLike(postId, isLiked);
    } catch (e) {
      // Revert the change if API call fails
      setState(() {
        _posts[postIndex] = _posts[postIndex].copyWith(
          isLiked: !isLiked,
          likes: !isLiked
              ? _posts[postIndex].likes + 1
              : _posts[postIndex].likes - 1,
        );
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Error updating like: \$e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  void _toggleShare(String postId, bool isShared) async {
    final postIndex = _posts.indexWhere((post) => post.id == postId);
    if (postIndex == -1) return;

    setState(() {
      _posts[postIndex] = _posts[postIndex].copyWith(
        isShared: isShared,
        shares: isShared
            ? _posts[postIndex].shares + 1
            : _posts[postIndex].shares - 1,
      );
    });

    // Sharing doesn't typically require API call, just UI update
  }
}
