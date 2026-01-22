import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class HiveSphereSearchFiltersScreen extends StatefulWidget {
  const HiveSphereSearchFiltersScreen({super.key});

  @override
  State<HiveSphereSearchFiltersScreen> createState() =>
      _HiveSphereSearchFiltersScreenState();
}

class _HiveSphereSearchFiltersScreenState
    extends State<HiveSphereSearchFiltersScreen> {
  String _timeRange = 'All Time';
  String _sortBy = 'Relevance';
  bool _includeNSFW = false;
  String _postType = 'All';
  String _community = 'All Communities';

  final List<String> _timeRanges = [
    'All Time',
    'Past 24 Hours',
    'Past Week',
    'Past Month',
    'Past Year'
  ];
  final List<String> _sortOptions = [
    'Relevance',
    'Top',
    'New',
    'Comments',
    'Hot'
  ];
  final List<String> _postTypes = ['All', 'Text', 'Image', 'Video', 'Link'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Search Filters'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          TextButton(
            onPressed: () {
              // Apply filters
              Navigator.pop(context);
            },
            child: const Text('Apply'),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Filter your search',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 24),

            // Time Range Filter
            _buildFilterCard(
              title: 'Time Range',
              subtitle: _timeRange,
              onTap: () => _showTimeRangeDialog(),
            ),

            // Sort By Filter
            _buildFilterCard(
              title: 'Sort By',
              subtitle: _sortBy,
              onTap: () => _showSortByDialog(),
            ),

            // Post Type Filter
            _buildFilterCard(
              title: 'Post Type',
              subtitle: _postType,
              onTap: () => _showPostTypeDialog(),
            ),

            // Community Filter
            _buildFilterCard(
              title: 'Community',
              subtitle: _community,
              onTap: () => _showCommunityDialog(),
            ),

            // NSFW Filter
            Card(
              child: SwitchListTile(
                title: const Text('Include NSFW'),
                value: _includeNSFW,
                onChanged: (bool value) {
                  setState(() {
                    _includeNSFW = value;
                  });
                },
              ),
            ),

            const SizedBox(height: 16),

            // Reset Filters Button
            ElevatedButton(
              onPressed: _resetFilters,
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.grey[300],
                foregroundColor: Colors.black,
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
              child: const Text('Reset Filters'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterCard({
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return Card(
      child: ListTile(
        title: Text(title),
        subtitle: Text(subtitle),
        trailing: const Icon(Icons.arrow_forward_ios),
        onTap: onTap,
      ),
    );
  }

  void _showTimeRangeDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Time Range'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: _timeRanges.map((String range) {
              return RadioListTile<String>(
                title: Text(range),
                value: range,
                groupValue: _timeRange,
                onChanged: (String? value) {
                  setState(() {
                    _timeRange = value!;
                  });
                  Navigator.pop(context);
                },
              );
            }).toList(),
          ),
        );
      },
    );
  }

  void _showSortByDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Sort By'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: _sortOptions.map((String option) {
              return RadioListTile<String>(
                title: Text(option),
                value: option,
                groupValue: _sortBy,
                onChanged: (String? value) {
                  setState(() {
                    _sortBy = value!;
                  });
                  Navigator.pop(context);
                },
              );
            }).toList(),
          ),
        );
      },
    );
  }

  void _showPostTypeDialog() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Post Type'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: _postTypes.map((String type) {
              return RadioListTile<String>(
                title: Text(type),
                value: type,
                groupValue: _postType,
                onChanged: (String? value) {
                  setState(() {
                    _postType = value!;
                  });
                  Navigator.pop(context);
                },
              );
            }).toList(),
          ),
        );
      },
    );
  }

  void _showCommunityDialog() {
    // This would typically show a list of communities to filter by
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Select Community'),
          content: const Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                decoration: InputDecoration(
                  hintText: 'Search communities...',
                  prefixIcon: Icon(Icons.search),
                ),
              ),
              SizedBox(height: 16),
              // List of communities would go here
              ListTile(
                title: Text('All Communities'),
                trailing: Icon(Icons.check),
              ),
              ListTile(
                title: Text('Technology'),
              ),
              ListTile(
                title: Text('Science'),
              ),
              ListTile(
                title: Text('Gaming'),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(context);
              },
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Theme.of(context).colorScheme.onPrimary,
              ),
              child: const Text('Select'),
            ),
          ],
        );
      },
    );
  }

  void _resetFilters() {
    setState(() {
      _timeRange = 'All Time';
      _sortBy = 'Relevance';
      _includeNSFW = false;
      _postType = 'All';
      _community = 'All Communities';
    });
  }
}
