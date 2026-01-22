// Media Viewer Screen
// FR-HIV1.15 - Media Viewer
import 'package:flutter/material.dart';

class HiveSphereMediaViewerScreen extends StatefulWidget {
  final List<MediaItem> mediaItems;
  final int initialIndex;

  const HiveSphereMediaViewerScreen({
    super.key,
    required this.mediaItems,
    this.initialIndex = 0,
  });

  @override
  State<HiveSphereMediaViewerScreen> createState() =>
      _HiveSphereMediaViewerScreenState();
}

class _HiveSphereMediaViewerScreenState
    extends State<HiveSphereMediaViewerScreen> {
  late PageController _pageController;
  late int _currentIndex;

  @override
  void initState() {
    super.initState();
    _currentIndex = widget.initialIndex;
    _pageController = PageController(initialPage: widget.initialIndex);
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          // Media viewer
          PageView.builder(
            controller: _pageController,
            onPageChanged: (index) {
              setState(() {
                _currentIndex = index;
              });
            },
            itemCount: widget.mediaItems.length,
            itemBuilder: (context, index) {
              final mediaItem = widget.mediaItems[index];
              return _buildMediaItem(mediaItem);
            },
          ),

          // Top bar with close button and media info
          SafeArea(
            child: Container(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () {
                      Navigator.of(context).pop();
                    },
                  ),
                  Text(
                    '${_currentIndex + 1}/${widget.mediaItems.length}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                    ),
                  ),
                  const SizedBox(width: 48), // Spacer for alignment
                ],
              ),
            ),
          ),

          // Bottom info panel
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: Container(
              padding: const EdgeInsets.all(16.0),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.bottomCenter,
                  end: Alignment.topCenter,
                  colors: [
                    Colors.black87,
                    Colors.transparent,
                  ],
                ),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 16,
                        backgroundColor: Colors
                            .primaries[_currentIndex % Colors.primaries.length],
                        child: Text(
                          'U${_currentIndex + 1}',
                          style: const TextStyle(
                              fontSize: 12, color: Colors.white),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'User ${_currentIndex + 1}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            Text(
                              'r/Community${_currentIndex + 1}',
                              style: TextStyle(
                                color: Colors.grey[300],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    widget.mediaItems[_currentIndex].caption ?? '',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 14,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      _buildAction(Icons.arrow_upward, '124'),
                      const SizedBox(width: 16),
                      _buildAction(Icons.arrow_downward, '12'),
                      const SizedBox(width: 16),
                      _buildAction(Icons.comment, '42'),
                      const SizedBox(width: 16),
                      _buildAction(Icons.share, '5'),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMediaItem(MediaItem mediaItem) {
    return InteractiveViewer(
      child: Container(
        color: Colors.black,
        child: Center(
          child: _buildMediaContent(mediaItem),
        ),
      ),
    );
  }

  Widget _buildMediaContent(MediaItem mediaItem) {
    switch (mediaItem.type) {
      case MediaType.image:
        return Image.network(
          mediaItem.url,
          fit: BoxFit.contain,
          loadingBuilder: (context, child, loadingProgress) {
            if (loadingProgress == null) return child;
            return Center(
              child: CircularProgressIndicator(
                value: loadingProgress.expectedTotalBytes != null
                    ? loadingProgress.cumulativeBytesLoaded /
                        loadingProgress.expectedTotalBytes!
                    : null,
              ),
            );
          },
          errorBuilder: (context, error, stackTrace) {
            return const Icon(
              Icons.broken_image,
              size: 60,
              color: Colors.grey,
            );
          },
        );
      case MediaType.video:
        // For now, just show a placeholder since we don't have video player
        return Stack(
          alignment: Alignment.center,
          children: [
            Image.network(
              mediaItem.thumbnailUrl ?? mediaItem.url,
              fit: BoxFit.contain,
              loadingBuilder: (context, child, loadingProgress) {
                if (loadingProgress == null) return child;
                return Center(
                  child: CircularProgressIndicator(
                    value: loadingProgress.expectedTotalBytes != null
                        ? loadingProgress.cumulativeBytesLoaded /
                            loadingProgress.expectedTotalBytes!
                        : null,
                  ),
                );
              },
              errorBuilder: (context, error, stackTrace) {
                return const Icon(
                  Icons.broken_image,
                  size: 60,
                  color: Colors.grey,
                );
              },
            ),
            const Icon(
              Icons.play_circle,
              size: 60,
              color: Colors.white,
            ),
          ],
        );
    }
  }

  Widget _buildAction(IconData icon, String text) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, color: Colors.white, size: 18),
        const SizedBox(width: 4),
        Text(
          text,
          style: const TextStyle(color: Colors.white, fontSize: 12),
        ),
      ],
    );
  }
}

enum MediaType { image, video }

class MediaItem {
  final String url;
  final MediaType type;
  final String? caption;
  final String? thumbnailUrl;

  MediaItem({
    required this.url,
    required this.type,
    this.caption,
    this.thumbnailUrl,
  });
}
