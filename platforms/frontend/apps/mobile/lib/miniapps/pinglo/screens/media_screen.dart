import 'package:flutter/material.dart';

class PingloMediaScreen extends StatefulWidget {
  const PingloMediaScreen({super.key});

  @override
  State<PingloMediaScreen> createState() => _PingloMediaScreenState();
}

class _PingloMediaScreenState extends State<PingloMediaScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Media'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Search media
            },
          ),
        ],
      ),
      body: DefaultTabController(
        length: 4,
        child: Column(
          children: [
            const TabBar(
              isScrollable: true,
              tabs: [
                Tab(text: 'All'),
                Tab(text: 'Photos'),
                Tab(text: 'Videos'),
                Tab(text: 'Documents'),
              ],
            ),
            Expanded(
              child: TabBarView(
                children: [
                  _buildMediaGrid(),
                  _buildMediaGrid(type: 'Photos'),
                  _buildMediaGrid(type: 'Videos'),
                  _buildMediaGrid(type: 'Documents'),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMediaGrid({String type = 'All'}) {
    // Sample media items
    List<MediaItem> mediaItems = [
      MediaItem(
        type: 'image',
        path: 'assets/images/sample1.jpg',
        timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      ),
      MediaItem(
        type: 'video',
        path: 'assets/videos/sample1.mp4',
        timestamp: DateTime.now().subtract(const Duration(hours: 3)),
      ),
      MediaItem(
        type: 'image',
        path: 'assets/images/sample2.jpg',
        timestamp: DateTime.now().subtract(const Duration(days: 1)),
      ),
      MediaItem(
        type: 'document',
        path: 'assets/docs/sample.pdf',
        timestamp: DateTime.now().subtract(const Duration(days: 2)),
      ),
      MediaItem(
        type: 'image',
        path: 'assets/images/sample3.jpg',
        timestamp: DateTime.now().subtract(const Duration(days: 3)),
      ),
      MediaItem(
        type: 'video',
        path: 'assets/videos/sample2.mp4',
        timestamp: DateTime.now().subtract(const Duration(days: 4)),
      ),
    ];

    return Padding(
      padding: const EdgeInsets.all(8.0),
      child: GridView.builder(
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 3,
          crossAxisSpacing: 4,
          mainAxisSpacing: 4,
        ),
        itemCount: mediaItems.length,
        itemBuilder: (context, index) {
          final item = mediaItems[index];
          return _buildMediaItem(item);
        },
      ),
    );
  }

  Widget _buildMediaItem(MediaItem item) {
    return GestureDetector(
      onTap: () {
        // View media item
        _viewMediaItem(item);
      },
      onLongPress: () {
        // Select item for bulk operations
      },
      child: Container(
        decoration: BoxDecoration(
          color: Colors.grey[300],
          borderRadius: BorderRadius.circular(8),
        ),
        child: Stack(
          children: [
            // Placeholder for media content
            Container(
              decoration: BoxDecoration(
                color: Colors.grey[400],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(
                item.type == 'image'
                    ? Icons.image
                    : item.type == 'video'
                        ? Icons.video_file
                        : Icons.insert_drive_file,
                size: 40,
                color: Colors.grey[600],
              ),
            ),
            Positioned(
              bottom: 4,
              right: 4,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                decoration: BoxDecoration(
                  color: Colors.black54,
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  _formatTime(item.timestamp),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 10,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _viewMediaItem(MediaItem item) {
    // Navigate to media viewer
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => MediaViewerScreen(item: item),
      ),
    );
  }

  String _formatTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inMinutes < 1) {
      return 'now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h';
    } else {
      return '${difference.inDays}d';
    }
  }
}

class MediaItem {
  final String type; // 'image', 'video', 'document'
  final String path;
  final DateTime timestamp;

  MediaItem({
    required this.type,
    required this.path,
    required this.timestamp,
  });
}

class MediaViewerScreen extends StatelessWidget {
  final MediaItem item;

  const MediaViewerScreen({super.key, required this.item});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: Text(item.type.toUpperCase()),
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
      ),
      body: Center(
        child: Container(
          decoration: BoxDecoration(
            color: Colors.grey[800],
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(
            item.type == 'image'
                ? Icons.image
                : item.type == 'video'
                    ? Icons.video_file
                    : Icons.insert_drive_file,
            size: 100,
            color: Colors.grey[600],
          ),
        ),
      ),
    );
  }
}
