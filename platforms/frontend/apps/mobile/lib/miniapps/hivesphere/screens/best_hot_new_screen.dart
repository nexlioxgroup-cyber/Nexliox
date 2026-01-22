// Best/Hot/New Home Screen
// FR-HIV1.1 - Home (Best/Hot/New)
import 'package:flutter/material.dart';

class HiveSphereBestHotNewScreen extends StatefulWidget {
  const HiveSphereBestHotNewScreen({super.key});

  @override
  State<HiveSphereBestHotNewScreen> createState() =>
      _HiveSphereBestHotNewScreenState();
}

class _HiveSphereBestHotNewScreenState
    extends State<HiveSphereBestHotNewScreen> {
  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('HiveSphere'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Best'),
              Tab(text: 'Hot'),
              Tab(text: 'New'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            _FeedTabContent(title: 'Best Posts'),
            _FeedTabContent(title: 'Hot Posts'),
            _FeedTabContent(title: 'New Posts'),
          ],
        ),
      ),
    );
  }
}

class _FeedTabContent extends StatelessWidget {
  final String title;

  const _FeedTabContent({required this.title});

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: () async {
        // TODO: Implement pull to refresh
      },
      child: ListView.builder(
        itemCount: 10, // Placeholder for posts
        itemBuilder: (context, index) {
          return Card(
            margin: const EdgeInsets.all(8.0),
            child: Padding(
              padding: const EdgeInsets.all(12.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        backgroundColor:
                            Colors.primaries[index % Colors.primaries.length],
                        child: Text('U$index'),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'User $index',
                              style:
                                  const TextStyle(fontWeight: FontWeight.bold),
                            ),
                            Text(
                              'r/Community$index • 2h ago',
                              style: TextStyle(
                                  color: Colors.grey[600], fontSize: 12),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.more_vert),
                        onPressed: () {},
                      ),
                    ],
                  ),
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 8.0),
                    child: Text(
                      'This is a sample post title that could be quite long and contain interesting content that users want to read.',
                      style:
                          TextStyle(fontSize: 16, fontWeight: FontWeight.w500),
                    ),
                  ),
                  const Text(
                    'This is the post content that provides more details about the topic. It could be a discussion, a question, or sharing information with the community.',
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                    children: [
                      _buildAction(Icons.arrow_upward, 'Upvote'),
                      _buildAction(Icons.arrow_downward, 'Downvote'),
                      _buildAction(Icons.comment, 'Comment'),
                      _buildAction(Icons.share, 'Share'),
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

  Widget _buildAction(IconData icon, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16),
        const SizedBox(width: 4),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}
