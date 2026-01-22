// Status Viewer Screen
// FR-PIN1.20 - Status Viewer
import 'package:flutter/material.dart';

class PingloStatusViewerScreen extends StatefulWidget {
  final String? userId;
  final String? userName;

  const PingloStatusViewerScreen({
    super.key,
    this.userId,
    this.userName,
  });

  @override
  State<PingloStatusViewerScreen> createState() =>
      _PingloStatusViewerScreenState();
}

class _PingloStatusViewerScreenState extends State<PingloStatusViewerScreen> {
  final List<StatusItem> _statusItems = [
    StatusItem(
      id: '1',
      userId: 'user1',
      userName: 'John Doe',
      avatarUrl: 'https://via.placeholder.com/150',
      timestamp: DateTime.now().subtract(const Duration(minutes: 10)),
      mediaUrl:
          'https://via.placeholder.com/400x700/FF6B6B/FFFFFF?text=Status+1',
      mediaType: MediaType.image,
      seenBy: 42,
    ),
    StatusItem(
      id: '2',
      userId: 'user2',
      userName: 'Jane Smith',
      avatarUrl: 'https://via.placeholder.com/150',
      timestamp: DateTime.now().subtract(const Duration(minutes: 25)),
      mediaUrl:
          'https://via.placeholder.com/400x700/4ECDC4/FFFFFF?text=Status+2',
      mediaType: MediaType.image,
      seenBy: 28,
    ),
    StatusItem(
      id: '3',
      userId: 'user3',
      userName: 'Bob Johnson',
      avatarUrl: 'https://via.placeholder.com/150',
      timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      mediaUrl:
          'https://via.placeholder.com/400x700/45B7D1/FFFFFF?text=Status+3',
      mediaType: MediaType.video,
      seenBy: 15,
    ),
  ];

  int _currentIndex = 0;
  bool _isPaused = false;

  @override
  Widget build(BuildContext context) {
    if (_statusItems.isEmpty) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Status'),
        ),
        body: const Center(
          child: Text('No statuses to view'),
        ),
      );
    }

    final currentStatus = _statusItems[_currentIndex];

    return Scaffold(
      body: Stack(
        children: [
          // Status media
          GestureDetector(
            onTap: () {
              setState(() {
                _isPaused = !_isPaused;
              });
            },
            onHorizontalDragEnd: (details) {
              if (details.velocity.pixelsPerSecond.dx > 0) {
                // Swipe right - go to previous
                if (_currentIndex > 0) {
                  setState(() {
                    _currentIndex--;
                  });
                }
              } else if (details.velocity.pixelsPerSecond.dx < 0) {
                // Swipe left - go to next
                if (_currentIndex < _statusItems.length - 1) {
                  setState(() {
                    _currentIndex++;
                  });
                }
              }
            },
            child: Container(
              color: Colors.black,
              child: Center(
                child: _buildStatusMedia(currentStatus),
              ),
            ),
          ),

          // Top bar with user info
          SafeArea(
            child: Container(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                children: [
                  CircleAvatar(
                    backgroundImage: NetworkImage(currentStatus.avatarUrl),
                    radius: 20,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          currentStatus.userName,
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 16,
                          ),
                        ),
                        Text(
                          _formatTimeAgo(currentStatus.timestamp),
                          style: const TextStyle(
                            color: Colors.grey,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () {
                      Navigator.of(context).pop();
                    },
                  ),
                ],
              ),
            ),
          ),

          // Progress indicators
          Positioned(
            top: 60,
            left: 0,
            right: 0,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              child: Row(
                children: List.generate(
                  _statusItems.length,
                  (index) => Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(
                        right: index < _statusItems.length - 1 ? 4 : 0,
                      ),
                      child: LinearProgressIndicator(
                        value: index < _currentIndex
                            ? 1.0
                            : index == _currentIndex && !_isPaused
                                ? _getCurrentProgress()
                                : 0.0,
                        backgroundColor: Colors.grey[700],
                        valueColor: const AlwaysStoppedAnimation<Color>(
                          Colors.white,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),

          // Bottom info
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
                  Text(
                    currentStatus.userName,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${currentStatus.seenBy} views',
                    style: const TextStyle(
                      color: Colors.grey,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Navigation arrows
          if (_currentIndex > 0)
            Positioned(
              left: 20,
              top: 0,
              bottom: 0,
              child: Center(
                child: IconButton(
                  icon: const Icon(Icons.arrow_back_ios, color: Colors.white),
                  onPressed: () {
                    if (_currentIndex > 0) {
                      setState(() {
                        _currentIndex--;
                      });
                    }
                  },
                ),
              ),
            ),
          if (_currentIndex < _statusItems.length - 1)
            Positioned(
              right: 20,
              top: 0,
              bottom: 0,
              child: Center(
                child: IconButton(
                  icon:
                      const Icon(Icons.arrow_forward_ios, color: Colors.white),
                  onPressed: () {
                    if (_currentIndex < _statusItems.length - 1) {
                      setState(() {
                        _currentIndex++;
                      });
                    }
                  },
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStatusMedia(StatusItem status) {
    switch (status.mediaType) {
      case MediaType.image:
        return InteractiveViewer(
          child: Image.network(
            status.mediaUrl,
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
        );
      case MediaType.video:
        // For now, just show a placeholder since we don't have video player
        return Stack(
          alignment: Alignment.center,
          children: [
            Image.network(
              status.mediaUrl,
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

  double _getCurrentProgress() {
    // Simulate progress - in a real app, this would be tied to timer
    return 0.6; // Placeholder value
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }
}

enum MediaType { image, video }

class StatusItem {
  final String id;
  final String userId;
  final String userName;
  final String avatarUrl;
  final DateTime timestamp;
  final String mediaUrl;
  final MediaType mediaType;
  final int seenBy;

  StatusItem({
    required this.id,
    required this.userId,
    required this.userName,
    required this.avatarUrl,
    required this.timestamp,
    required this.mediaUrl,
    required this.mediaType,
    required this.seenBy,
  });
}
