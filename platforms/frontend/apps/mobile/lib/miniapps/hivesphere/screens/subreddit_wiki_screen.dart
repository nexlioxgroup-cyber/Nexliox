import 'package:flutter/material.dart';

class HiveSphereSubredditWikiScreen extends StatefulWidget {
  const HiveSphereSubredditWikiScreen({super.key});

  @override
  State<HiveSphereSubredditWikiScreen> createState() =>
      _HiveSphereSubredditWikiScreenState();
}

class _HiveSphereSubredditWikiScreenState
    extends State<HiveSphereSubredditWikiScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Wiki'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Search in wiki
            },
          ),
        ],
      ),
      body: DefaultTabController(
        length: 2,
        child: Column(
          children: [
            const TabBar(
              tabs: [
                Tab(text: 'Pages'),
                Tab(text: 'About'),
              ],
            ),
            Expanded(
              child: TabBarView(
                children: [
                  // Wiki Pages Tab
                  _buildPagesTab(),

                  // About Tab
                  _buildAboutTab(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPagesTab() {
    final List<String> wikiPages = [
      'Community Rules',
      'FAQ',
      'Getting Started',
      'Moderation Guidelines',
      'Event Calendar',
      'Community Resources',
    ];

    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Community Wiki',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),

          // Search bar
          const TextField(
            decoration: InputDecoration(
              hintText: 'Search wiki pages...',
              prefixIcon: Icon(Icons.search),
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 16),

          // Wiki pages list
          Expanded(
            child: ListView.builder(
              itemCount: wikiPages.length,
              itemBuilder: (context, index) {
                return Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    leading: const Icon(Icons.article),
                    title: Text(wikiPages[index]),
                    trailing: const Icon(Icons.arrow_forward_ios),
                    onTap: () {
                      // Navigate to wiki page
                      _navigateToWikiPage(wikiPages[index]);
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAboutTab() {
    return const Padding(
      padding: EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'About This Community',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 16),
          Text(
            'This community was created to bring together people who share a common interest in technology and innovation. Our goal is to provide a space for meaningful discussions and knowledge sharing.',
            style: TextStyle(fontSize: 16),
          ),
          SizedBox(height: 24),
          Text(
            'Community Guidelines',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 8),
          Text(
            '• Be respectful to all members\n• Share relevant content\n• No spam or self-promotion\n• Follow community rules\n• Constructive discussions only',
            style: TextStyle(fontSize: 14),
          ),
          SizedBox(height: 24),
          Text(
            'Moderation Team',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Moderators: u/Admin1, u/Moderator2, u/Moderator3\n\nContact the moderation team for questions or concerns.',
            style: TextStyle(fontSize: 14),
          ),
        ],
      ),
    );
  }

  void _navigateToWikiPage(String pageName) {
    // Navigate to specific wiki page
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => WikiPageDetailScreen(pageName: pageName),
      ),
    );
  }
}

class WikiPageDetailScreen extends StatelessWidget {
  final String pageName;

  const WikiPageDetailScreen({super.key, required this.pageName});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(pageName),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                pageName,
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'This is the content of the wiki page. In a real implementation, this would contain the actual wiki content for the selected page. The content would be formatted appropriately and may include text, images, links, and other media.',
                style: TextStyle(fontSize: 16),
              ),
              const SizedBox(height: 16),
              const Text(
                'History',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Last edited by u/Editor1 • 2 days ago\nCreated by u/Creator1 • 6 months ago',
                style: TextStyle(fontSize: 14, color: Colors.grey),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
