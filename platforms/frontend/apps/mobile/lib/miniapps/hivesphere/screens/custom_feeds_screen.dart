import 'package:flutter/material.dart';

class HiveSphereCustomFeedsScreen extends StatefulWidget {
  const HiveSphereCustomFeedsScreen({super.key});

  @override
  State<HiveSphereCustomFeedsScreen> createState() =>
      _HiveSphereCustomFeedsScreenState();
}

class _HiveSphereCustomFeedsScreenState
    extends State<HiveSphereCustomFeedsScreen> {
  final List<String> _customFeeds = [
    'Technology News',
    'Programming Discussions',
    'Science & Space',
    'Gaming Updates',
    'Book Recommendations',
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Custom Feeds'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              // Navigate to create custom feed
              _createNewFeed();
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Your Custom Feeds',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),

            // Create new feed option
            Card(
              elevation: 4,
              child: ListTile(
                leading: const Icon(Icons.add),
                title: const Text('Create New Feed'),
                subtitle:
                    const Text('Build a custom feed based on your interests'),
                trailing: const Icon(Icons.arrow_forward_ios),
                onTap: () {
                  _createNewFeed();
                },
              ),
            ),
            const SizedBox(height: 16),

            // Saved feeds list
            Expanded(
              child: ListView.builder(
                itemCount: _customFeeds.length,
                itemBuilder: (context, index) {
                  return Card(
                    margin: const EdgeInsets.only(bottom: 12),
                    child: ListTile(
                      leading: const Icon(Icons.rss_feed),
                      title: Text(_customFeeds[index]),
                      trailing: PopupMenuButton(
                        onSelected: (value) {
                          if (value == 'edit') {
                            // Edit feed
                          } else if (value == 'delete') {
                            _deleteFeed(index);
                          }
                        },
                        itemBuilder: (context) => [
                          const PopupMenuItem(
                            value: 'edit',
                            child: Text('Edit'),
                          ),
                          const PopupMenuItem(
                            value: 'delete',
                            child: Text('Delete'),
                          ),
                        ],
                        child: const Icon(Icons.more_vert),
                      ),
                      onTap: () {
                        // Navigate to custom feed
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

  void _createNewFeed() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Create Custom Feed'),
          content: const Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                decoration: InputDecoration(
                  labelText: 'Feed Name',
                  hintText: 'Enter a name for your feed',
                ),
              ),
              SizedBox(height: 16),
              TextField(
                decoration: InputDecoration(
                  labelText: 'Keywords',
                  hintText: 'Enter keywords to filter by',
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                // Create the feed
                Navigator.of(context).pop();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
              ),
              child: const Text('Create'),
            ),
          ],
        );
      },
    );
  }

  void _deleteFeed(int index) {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Delete Feed'),
          content:
              Text('Are you sure you want to delete "${_customFeeds[index]}"?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                // Delete the feed
                Navigator.of(context).pop();
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red,
                foregroundColor: Colors.white,
              ),
              child: const Text('Delete'),
            ),
          ],
        );
      },
    );
  }
}
