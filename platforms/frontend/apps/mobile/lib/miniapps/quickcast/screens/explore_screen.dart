// Explore Screen
// FR-PIP1.2 - Explore Screen
import 'package:flutter/material.dart';

// Model for trending topics
class TrendingTopic {
  final String name;
  final String category;
  final int tweetCount;
  final bool isFollowing;

  TrendingTopic({
    required this.name,
    required this.category,
    required this.tweetCount,
    required this.isFollowing,
  });

  TrendingTopic copyWith({
    String? name,
    String? category,
    int? tweetCount,
    bool? isFollowing,
  }) {
    return TrendingTopic(
      name: name ?? this.name,
      category: category ?? this.category,
      tweetCount: tweetCount ?? this.tweetCount,
      isFollowing: isFollowing ?? this.isFollowing,
    );
  }
} 

// Model for tweet
class Tweet {
  final String id;
  final String username;
  final String displayName;
  final String content;
  final String timestamp;
  final int likes;
  final int retweets;
  final int comments;
  final bool isLiked;
  final bool isRetweeted;
  final String profileImage;

  Tweet({
    required this.id,
    required this.username,
    required this.displayName,
    required this.content,
    required this.timestamp,
    required this.likes,
    required this.retweets,
    required this.comments,
    required this.isLiked,
    required this.isRetweeted,
    required this.profileImage,
  });

  Tweet copyWith({
    String? id,
    String? username,
    String? displayName,
    String? content,
    String? timestamp,
    int? likes,
    int? retweets,
    int? comments,
    bool? isLiked,
    bool? isRetweeted,
    String? profileImage,
  }) {
    return Tweet(
      id: id ?? this.id,
      username: username ?? this.username,
      displayName: displayName ?? this.displayName,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      likes: likes ?? this.likes,
      retweets: retweets ?? this.retweets,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      isRetweeted: isRetweeted ?? this.isRetweeted,
      profileImage: profileImage ?? this.profileImage,
    );
  }
}

class QuickCastExploreScreen extends StatefulWidget {
  const QuickCastExploreScreen({super.key});

  @override
  State<QuickCastExploreScreen> createState() => _QuickCastExploreScreenState();
}

class _QuickCastExploreScreenState extends State<QuickCastExploreScreen> {
  final TextEditingController _searchController = TextEditingController();
  List<TrendingTopic> trendingTopics = [];
  List<Tweet> searchResults = [];
  bool _isLoading = true;
  String _currentTab = 'For You';

  @override
  void initState() {
    super.initState();
    _loadExploreData();
  }

  void _loadExploreData() {
    // Simulate loading data
    Future.delayed(const Duration(seconds: 1)).then((_) {
      setState(() {
        trendingTopics = [
          TrendingTopic(
            name: 'FlutterDev',
            category: 'Technology',
            tweetCount: 12500,
            isFollowing: false,
          ),
          TrendingTopic(
            name: 'MobileDevelopment',
            category: 'Technology',
            tweetCount: 8900,
            isFollowing: true,
          ),
          TrendingTopic(
            name: 'Nexliox',
            category: 'Trending',
            tweetCount: 5600,
            isFollowing: false,
          ),
          TrendingTopic(
            name: 'AI',
            category: 'Science',
            tweetCount: 23000,
            isFollowing: false,
          ),
          TrendingTopic(
            name: 'SpaceX',
            category: 'Science',
            tweetCount: 15400,
            isFollowing: true,
          ),
        ];

        searchResults = [
          Tweet(
            id: "1",
            username: "flutterdev",
            displayName: "Flutter Developer",
            content:
                "Just released the latest version of Flutter with exciting new features! Check out the documentation for more details.",
            timestamp: "1h",
            likes: 124,
            retweets: 35,
            comments: 18,
            isLiked: false,
            isRetweeted: false,
            profileImage: "https://via.placeholder.com/150",
          ),
          Tweet(
            id: "2",
            username: "technews",
            displayName: "Tech News",
            content:
                "Breaking: New breakthrough in mobile development technology could change how we build apps forever.",
            timestamp: "2h",
            likes: 245,
            retweets: 89,
            comments: 42,
            isLiked: true,
            isRetweeted: false,
            profileImage: "https://via.placeholder.com/150",
          ),
          Tweet(
            id: "3",
            username: "nexliox",
            displayName: "Nexliox Platform",
            content:
                "Excited to announce the launch of our new platform features! Users can now explore more content than ever before.",
            timestamp: "3h",
            likes: 89,
            retweets: 23,
            comments: 12,
            isLiked: false,
            isRetweeted: true,
            profileImage: "https://via.placeholder.com/150",
          ),
        ];
        _isLoading = false;
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Explore'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications),
            onPressed: () {},
          ),
          IconButton(
            icon: const Icon(Icons.mail_outline),
            onPressed: () {},
          ),
        ],
      ),
      body: Column(
        children: [
          // Search bar
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Search',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                fillColor: Colors.grey[200],
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(24),
                  borderSide: BorderSide.none,
                ),
              ),
              onChanged: (value) {
                _performSearch(value);
              },
            ),
          ),
          // Tabs
          SizedBox(
            height: 50,
            child: TabBar(
              labelColor: Theme.of(context).primaryColor,
              unselectedLabelColor: Colors.grey,
              indicatorColor: Theme.of(context).primaryColor,
              tabs: const [
                Tab(text: 'For You'),
                Tab(text: 'Trending'),
              ],
              onTap: (index) {
                setState(() {
                  _currentTab = index == 0 ? 'For You' : 'Trending';
                });
              },
            ),
          ),
          // Tab content
          Expanded(
            child: _currentTab == 'For You'
                ? _buildForYouContent()
                : _buildTrendingContent(),
          ),
        ],
      ),
    );
  }

  Widget _buildForYouContent() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return RefreshIndicator(
      onRefresh: () async {
        _loadExploreData();
      },
      child: ListView.builder(
        itemCount: searchResults.length,
        itemBuilder: (context, index) {
          final tweet = searchResults[index];
          return _buildTweetCard(tweet);
        },
      ),
    );
  }

  Widget _buildTrendingContent() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return RefreshIndicator(
      onRefresh: () async {
        _loadExploreData();
      },
      child: ListView.builder(
        itemCount: trendingTopics.length,
        itemBuilder: (context, index) {
          final topic = trendingTopics[index];
          return _buildTrendingCard(topic);
        },
      ),
    );
  }

  Widget _buildTrendingCard(TrendingTopic topic) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 16),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16.0),
        title: Text(
          topic.name,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              topic.category,
              style: TextStyle(
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 4),
            Text(
              '${_formatNumber(topic.tweetCount)} posts',
              style: TextStyle(
                color: Colors.grey[600],
              ),
            ),
          ],
        ),
        trailing: topic.isFollowing
            ? OutlinedButton(
                onPressed: () {
                  setState(() {
                    final i = trendingTopics.indexOf(topic);
                    if (i != -1) {
                      trendingTopics[i] = trendingTopics[i].copyWith(isFollowing: false);
                    }
                  });
                },
                child: const Text('Following'),
              )
            : ElevatedButton(
                onPressed: () {
                  setState(() {
                    final i = trendingTopics.indexOf(topic);
                    if (i != -1) {
                      trendingTopics[i] = trendingTopics[i].copyWith(isFollowing: true);
                    }
                  });
                },
                child: const Text('Follow'),
              ),
      ),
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
                  backgroundImage: NetworkImage(tweet.profileImage),
                  radius: 20,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            tweet.displayName,
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Text(
                            '@${tweet.username} · ${tweet.timestamp}',
                            style: TextStyle(
                              color: Colors.grey[600],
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
                    tweet.comments.toString(), () {}),
                _buildAction(
                  tweet.isRetweeted ? Icons.repeat : Icons.repeat_outlined,
                  tweet.retweets.toString(),
                  () {
                    setState(() {
                      final i = searchResults.indexOf(tweet);
                      if (i != -1) {
                        final prev = searchResults[i];
                        searchResults[i] = prev.copyWith(
                          isRetweeted: !prev.isRetweeted,
                          retweets: prev.isRetweeted ? prev.retweets - 1 : prev.retweets + 1,
                        );
                      }
                    });
                  },
                ),
                _buildAction(
                  tweet.isLiked ? Icons.favorite : Icons.favorite_border,
                  tweet.likes.toString(),
                  () {
                    setState(() {
                      final i = searchResults.indexOf(tweet);
                      if (i != -1) {
                        final prev = searchResults[i];
                        searchResults[i] = prev.copyWith(
                          isLiked: !prev.isLiked,
                          likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
                        );
                      }
                    });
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

  void _performSearch(String query) {
    // In a real app, this would call an API
    if (query.isEmpty) {
      setState(() {
        _isLoading = true;
      });
      Future.delayed(const Duration(seconds: 1)).then((_) {
        setState(() {
          _isLoading = false;
        });
      });
    }
  }

  String _formatNumber(int number) {
    if (number >= 1000000) {
      return '${(number / 1000000).toStringAsFixed(1)}M';
    } else if (number >= 1000) {
      return '${(number / 1000).toStringAsFixed(1)}K';
    }
    return number.toString();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }
}
