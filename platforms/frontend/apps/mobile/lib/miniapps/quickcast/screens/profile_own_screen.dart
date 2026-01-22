// Profile (own) Screen
// FR-PIP1.8 - Profile (own) Screen
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/tweet.dart';
import '../providers/tweet_provider.dart';

import '../utils/utils.dart';

class QuickCastProfileOwnScreen extends StatefulWidget {
  const QuickCastProfileOwnScreen({super.key});

  @override
  State<QuickCastProfileOwnScreen> createState() =>
      _QuickCastProfileOwnScreenState();
}

class _QuickCastProfileOwnScreenState extends State<QuickCastProfileOwnScreen> {
  @override
  void initState() {
    super.initState();
    // Load user tweets when screen is initialized
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final tweetProvider = Provider.of<TweetProvider>(context, listen: false);
      tweetProvider.fetchUserTweets();
    });
  }

  @override
  Widget build(BuildContext context) {
    final tweetProvider = Provider.of<TweetProvider>(context);
    final tweets = tweetProvider.userTweets;

    return Scaffold(
      appBar: AppBar(
        title: const Text('My Profile'),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () {
              // Navigate to profile settings
              Navigator.pushNamed(context, '/quickcast/settings');
            },
          ),
          IconButton(
            icon: const Icon(Icons.more_vert),
            onPressed: () {
              // Show more options
              _showMoreOptions();
            },
          ),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(
            child: Column(
              children: [
                // Banner Image
                Container(
                  height: 150,
                  decoration: BoxDecoration(
                    image: const DecorationImage(
                      image:
                          NetworkImage('https://via.placeholder.com/800x200'),
                      fit: BoxFit.cover,
                    ),
                    color: Colors.grey[300]!,
                  ),
                ),
                // Profile Info
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          // Profile Image
                          const CircleAvatar(
                            radius: 40,
                            backgroundColor: Colors.white,
                            backgroundImage:
                                NetworkImage('https://via.placeholder.com/150'),
                            child: Icon(Icons.person, size: 40),
                          ),
                          const SizedBox(width: 16),
                          // Stats
                          Expanded(
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                              children: [
                                _buildStat(24, 'Tweets'),
                                _buildStat(342, 'Following'),
                                _buildStat(1289, 'Followers'),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        'John Doe',
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const Text(
                        '@johndoe',
                        style: TextStyle(
                          color: Colors.grey,
                          fontSize: 16,
                        ),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Software developer passionate about Flutter and mobile development. Love to share knowledge with the community.',
                        style: TextStyle(fontSize: 16),
                      ),
                      const SizedBox(height: 8),
                      const Row(
                        children: [
                          Row(
                            children: [
                              Icon(Icons.location_on,
                                  size: 16, color: Colors.grey),
                              SizedBox(width: 4),
                              Text(
                                'San Francisco, CA',
                                style: TextStyle(color: Colors.grey),
                              ),
                              SizedBox(width: 8),
                            ],
                          ),
                          Row(
                            children: [
                              Icon(Icons.link, size: 16, color: Colors.blue),
                              SizedBox(width: 4),
                              Text(
                                'johndoe.dev',
                                style: TextStyle(color: Colors.blue),
                              ),
                            ],
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Joined May 2020',
                        style: TextStyle(color: Colors.grey),
                      ),
                    ],
                  ),
                ),
                const Divider(height: 1),
                // Tabs
                const SizedBox(
                  height: 50,
                  child: TabBar(
                    tabs: [
                      Tab(text: 'Posts'),
                      Tab(text: 'Replies'),
                      Tab(text: 'Media'),
                      Tab(text: 'Likes'),
                    ],
                  ),
                ),
              ],
            ),
          ),
          // Tweets List
          SliverList(
            delegate: SliverChildBuilderDelegate(
              (context, index) {
                if (index >= tweets.length) {
                  return const SizedBox.shrink();
                }
                final tweet = tweets[index];
                return _buildTweetCard(tweet);
              },
              childCount: tweets.length,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStat(int count, String label) {
    return Column(
      children: [
        Text(
          count.toString(),
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: const TextStyle(
            color: Colors.grey,
            fontSize: 14,
          ),
        ),
      ],
    );
  }

  Widget _buildTweetCard(Tweet tweet) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 16),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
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
                      Row(
                        children: [
                          Text(
                            tweet.userName,
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Text(
                            '${tweet.userHandle} · ${DateFormatter.formatTimeAgo(tweet.createdAt)}',
                            style: const TextStyle(
                              color: Colors.grey,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(tweet.content),
                    ],
                  ),
                ),
                const Icon(Icons.more_horiz),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildAction(Icons.chat_bubble_outline,
                    TextUtils.formatNumber(tweet.replies), () {}),
                _buildAction(
                  tweet.isRetweeted ? Icons.repeat : Icons.repeat_outlined,
                  TextUtils.formatNumber(tweet.retweets),
                  () {
                    final tweetProvider =
                        Provider.of<TweetProvider>(context, listen: false);
                    tweetProvider.toggleRetweet(tweet.id);
                  },
                ),
                _buildAction(
                  tweet.isLiked ? Icons.favorite : Icons.favorite_border,
                  TextUtils.formatNumber(tweet.likes),
                  () {
                    final tweetProvider =
                        Provider.of<TweetProvider>(context, listen: false);
                    tweetProvider.toggleLike(tweet.id);
                  },
                ),
                _buildAction(Icons.share_outlined, '', () {}),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAction(IconData icon, String label, VoidCallback onTap) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        IconButton(
          icon: Icon(icon, size: 20),
          onPressed: onTap,
        ),
        if (label.isNotEmpty) Text(label),
      ],
    );
  }

  void _showMoreOptions() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ListTile(
            leading: const Icon(Icons.bookmark_add_outlined),
            title: const Text('Add/remove from Bookmarks'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.bookmark_remove_outlined),
            title: const Text('Lists'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          ListTile(
            leading: const Icon(Icons.person_add_outlined),
            title: const Text('Share profile'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
          const Divider(),
          ListTile(
            leading: const Icon(Icons.report_outlined),
            title: const Text('Report account'),
            onTap: () {
              Navigator.pop(context);
            },
          ),
        ],
      ),
    );
  }
}
