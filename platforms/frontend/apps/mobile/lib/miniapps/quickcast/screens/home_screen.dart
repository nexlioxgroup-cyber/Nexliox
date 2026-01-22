// Home (For You / Following) Screen
// FR-PIP1.1 - Home Screen
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/tweet.dart';
import '../providers/tweet_provider.dart';

import '../utils/utils.dart';

class QuickCastHomeScreen extends StatefulWidget {
  const QuickCastHomeScreen({super.key});

  @override
  State<QuickCastHomeScreen> createState() => _QuickCastHomeScreenState();
}

class _QuickCastHomeScreenState extends State<QuickCastHomeScreen>
    with TickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    // Load tweets when screen is initialized
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final tweetProvider = Provider.of<TweetProvider>(context, listen: false);
      tweetProvider.fetchFeedTweets();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _refreshTweets() async {
    final tweetProvider = Provider.of<TweetProvider>(context, listen: false);
    await tweetProvider.fetchFeedTweets();
  }

  @override
  Widget build(BuildContext context) {
    final tweetProvider = Provider.of<TweetProvider>(context);
    final tweets = tweetProvider.feedTweets;
    final isLoading = tweetProvider.isLoading;

    return Scaffold(
      appBar: AppBar(
        title: const Text('QuickCast'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'For You'),
            Tab(text: 'Following'),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search
              Navigator.pushNamed(context, '/quickcast/search');
            },
          ),
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {
              // Navigate to notifications
              Navigator.pushNamed(context, '/quickcast/notifications');
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refreshTweets,
        child: isLoading
            ? const Center(child: CircularProgressIndicator())
            : TabBarView(
                controller: _tabController,
                children: [
                  _buildFeed(tweets),
                  _buildFeed(tweets), // For now, same content for both tabs
                ],
              ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Navigate to compose tweet
          Navigator.pushNamed(context, '/quickcast/compose');
        },
        child: const Icon(Icons.edit),
      ),
    );
  }

  Widget _buildFeed(List<Tweet> tweets) {
    if (tweets.isEmpty) {
      return const Center(
        child: Text('No tweets yet. Start following some users!'),
      );
    }

    return ListView.builder(
      itemCount: tweets.length,
      itemBuilder: (context, index) {
        final tweet = tweets[index];
        return Card(
          margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
          child: Padding(
            padding: const EdgeInsets.all(12.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Tweet header
                Row(
                  children: [
                    CircleAvatar(
                      backgroundImage: tweet.userAvatar != null
                          ? NetworkImage(tweet.userAvatar!)
                          : null,
                      child: tweet.userAvatar == null
                          ? const Icon(Icons.person)
                          : null,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            tweet.userName,
                            style: const TextStyle(fontWeight: FontWeight.bold),
                          ),
                          Text(
                            tweet.userHandle,
                            style: const TextStyle(color: Colors.grey),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.more_horiz),
                      onPressed: () {
                        // Tweet options
                        _showTweetOptions(tweet);
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 8),

                // Tweet content
                Text(
                  tweet.content,
                  style: const TextStyle(fontSize: 16),
                ),

                // Media if available
                if (tweet.imageUrl != null || tweet.videoUrl != null) ...[
                  const SizedBox(height: 8),
                  Container(
                    height: 200,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(8),
                      color: Colors.grey[300],
                    ),
                    child: tweet.imageUrl != null
                        ? Image.network(
                            tweet.imageUrl!,
                            fit: BoxFit.cover,
                          )
                        : const Icon(Icons.play_circle),
                  ),
                ],

                const SizedBox(height: 12),

                // Tweet actions
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _buildAction(
                      Icons.comment,
                      TextUtils.formatNumber(tweet.replies),
                      () {
                        // Handle comment
                      },
                    ),
                    _buildAction(
                      Icons.repeat,
                      TextUtils.formatNumber(tweet.retweets),
                      () {
                        _toggleRetweet(tweet);
                      },
                      color: tweet.isRetweeted ? Colors.green : null,
                    ),
                    _buildAction(
                      tweet.isLiked ? Icons.favorite : Icons.favorite_border,
                      TextUtils.formatNumber(tweet.likes),
                      () {
                        _toggleLike(tweet);
                      },
                      color: tweet.isLiked ? Colors.red : null,
                    ),
                    _buildAction(
                      Icons.send,
                      'Share',
                      () {
                        // Handle share
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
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

  void _toggleLike(Tweet tweet) {
    final tweetProvider = Provider.of<TweetProvider>(context, listen: false);
    tweetProvider.toggleLike(tweet.id);
  }

  void _toggleRetweet(Tweet tweet) {
    final tweetProvider = Provider.of<TweetProvider>(context, listen: false);
    tweetProvider.toggleRetweet(tweet.id);
  }

  void _showTweetOptions(Tweet tweet) {
    showModalBottomSheet(
      context: context,
      builder: (context) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ListTile(
            leading: const Icon(Icons.comment),
            title: const Text('Add to Thread'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.repeat),
            title: const Text('Retweet'),
            onTap: () {
              _toggleRetweet(tweet);
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.favorite_border),
            title: const Text('Like'),
            onTap: () {
              _toggleLike(tweet);
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.bookmark_add_outlined),
            title: const Text('Add to Bookmarks'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.share),
            title: const Text('Share'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          const Divider(),
          ListTile(
            leading: const Icon(Icons.report_outlined),
            title: const Text('Report Tweet'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
        ],
      ),
    );
  }
}
