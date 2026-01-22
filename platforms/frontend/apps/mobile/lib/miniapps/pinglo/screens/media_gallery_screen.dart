// Media Gallery Screen
// FR-PIN1.24 - Media Gallery
import 'package:flutter/material.dart';

class PingloMediaGalleryScreen extends StatefulWidget {
  const PingloMediaGalleryScreen({super.key});

  @override
  State<PingloMediaGalleryScreen> createState() =>
      _PingloMediaGalleryScreenState();
}

class _PingloMediaGalleryScreenState extends State<PingloMediaGalleryScreen> {
  final List<MediaItem> _mediaItems = [
    MediaItem(
      id: '1',
      url: 'https://via.placeholder.com/400x700/FF6B6B/FFFFFF?text=Image+1',
      type: MediaType.image,
      timestamp: DateTime.now().subtract(const Duration(minutes: 10)),
      size: '2.4 MB',
      duration: null,
    ),
    MediaItem(
      id: '2',
      url: 'https://via.placeholder.com/400x700/4ECDC4/FFFFFF?text=Video+1',
      type: MediaType.video,
      timestamp: DateTime.now().subtract(const Duration(minutes: 25)),
      size: '15.2 MB',
      duration: const Duration(minutes: 1, seconds: 30),
    ),
    MediaItem(
      id: '3',
      url: 'https://via.placeholder.com/400x700/45B7D1/FFFFFF?text=Image+2',
      type: MediaType.image,
      timestamp: DateTime.now().subtract(const Duration(hours: 1)),
      size: '3.1 MB',
      duration: null,
    ),
    MediaItem(
      id: '4',
      url: 'https://via.placeholder.com/400x700/96CEB4/FFFFFF?text=Image+3',
      type: MediaType.image,
      timestamp: DateTime.now().subtract(const Duration(hours: 2)),
      size: '2.8 MB',
      duration: null,
    ),
    MediaItem(
      id: '5',
      url: 'https://via.placeholder.com/400x700/FFEAA7/FFFFFF?text=Video+2',
      type: MediaType.video,
      timestamp: DateTime.now().subtract(const Duration(hours: 3)),
      size: '24.7 MB',
      duration: const Duration(minutes: 2, seconds: 15),
    ),
    MediaItem(
      id: '6',
      url: 'https://via.placeholder.com/400x700/DDA0DD/FFFFFF?text=Image+4',
      type: MediaType.image,
      timestamp: DateTime.now().subtract(const Duration(hours: 5)),
      size: '4.2 MB',
      duration: null,
    ),
  ];

  List<MediaItem> _selectedItems = [];
  bool _isSelectionMode = false;
  String _sortBy = 'Date';
  bool _showImagesOnly = false;
  bool _showVideosOnly = false;

  @override
  Widget build(BuildContext context) {
    List<MediaItem> filteredItems = _getFilteredMediaItems();

    return Scaffold(
      appBar: _isSelectionMode
          ? AppBar(
              title: Text('${_selectedItems.length} selected'),
              backgroundColor: Colors.black,
              foregroundColor: Colors.white,
              actions: [
                IconButton(
                  icon: const Icon(Icons.delete),
                  onPressed: _deleteSelected,
                ),
                IconButton(
                  icon: const Icon(Icons.share),
                  onPressed: _shareSelected,
                ),
                IconButton(
                  icon: const Icon(Icons.select_all),
                  onPressed: _selectAll,
                ),
              ],
            )
          : AppBar(
              title: const Text('Media Gallery'),
              actions: [
                IconButton(
                  icon: const Icon(Icons.search),
                  onPressed: () {
                    // TODO: Implement search
                  },
                ),
                PopupMenuButton<String>(
                  onSelected: (String result) {
                    _handleSortOption(result);
                  },
                  itemBuilder: (BuildContext context) => [
                    const PopupMenuItem<String>(
                      value: 'date',
                      child: Text('Sort by Date'),
                    ),
                    const PopupMenuItem<String>(
                      value: 'size',
                      child: Text('Sort by Size'),
                    ),
                    const PopupMenuItem<String>(
                      value: 'type',
                      child: Text('Sort by Type'),
                    ),
                  ],
                ),
              ],
            ),
      body: Column(
        children: [
          // Filters
          Container(
            padding: const EdgeInsets.all(16.0),
            child: Row(
              children: [
                Expanded(
                  child: ToggleButtons(
                    isSelected: [_showImagesOnly, _showVideosOnly],
                    onPressed: (int index) {
                      setState(() {
                        if (index == 0) {
                          _showImagesOnly = !_showImagesOnly;
                          if (_showImagesOnly) _showVideosOnly = false;
                        } else if (index == 1) {
                          _showVideosOnly = !_showVideosOnly;
                          if (_showVideosOnly) _showImagesOnly = false;
                        }
                      });
                    },
                    children: const [
                      Padding(
                        padding: EdgeInsets.symmetric(horizontal: 8.0),
                        child: Text('Images'),
                      ),
                      Padding(
                        padding: EdgeInsets.symmetric(horizontal: 8.0),
                        child: Text('Videos'),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Gallery
          Expanded(
            child: GridView.builder(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 3,
                crossAxisSpacing: 2,
                mainAxisSpacing: 2,
              ),
              itemCount: filteredItems.length,
              itemBuilder: (context, index) {
                final item = filteredItems[index];
                final isSelected = _selectedItems.contains(item);

                return GestureDetector(
                  onLongPress: () {
                    setState(() {
                      _isSelectionMode = true;
                      _selectedItems.add(item);
                    });
                  },
                  onTap: () {
                    if (_isSelectionMode) {
                      setState(() {
                        if (isSelected) {
                          _selectedItems.remove(item);
                          if (_selectedItems.isEmpty) {
                            _isSelectionMode = false;
                          }
                        } else {
                          _selectedItems.add(item);
                        }
                      });
                    } else {
                      _viewMedia(item);
                    }
                  },
                  child: Container(
                    color:
                        isSelected ? Colors.blue.withValues(alpha: 0.5) : null,
                    child: Stack(
                      children: [
                        // Media preview
                        Image.network(
                          item.url,
                          fit: BoxFit.cover,
                          width: double.infinity,
                          height: double.infinity,
                          loadingBuilder: (context, child, loadingProgress) {
                            if (loadingProgress == null) return child;
                            return Container(
                              color: Colors.grey[300],
                              child: const Center(
                                child: Icon(Icons.image, size: 30),
                              ),
                            );
                          },
                          errorBuilder: (context, error, stackTrace) {
                            return Container(
                              color: Colors.grey[300],
                              child: const Center(
                                child: Icon(Icons.broken_image, size: 30),
                              ),
                            );
                          },
                        ),

                        // Video indicator
                        if (item.type == MediaType.video)
                          Positioned(
                            bottom: 4,
                            right: 4,
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 4,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.black54,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                _formatDuration(item.duration!),
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 10,
                                ),
                              ),
                            ),
                          ),

                        // Selection indicator
                        if (isSelected)
                          Positioned(
                            top: 4,
                            right: 4,
                            child: Container(
                              width: 24,
                              height: 24,
                              decoration: const BoxDecoration(
                                color: Colors.blue,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.check,
                                color: Colors.white,
                                size: 16,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
      floatingActionButton: _isSelectionMode
          ? null
          : FloatingActionButton(
              onPressed: _createNewMedia,
              child: const Icon(Icons.add_a_photo),
            ),
    );
  }

  List<MediaItem> _getFilteredMediaItems() {
    List<MediaItem> items = List.from(_mediaItems);

    if (_showImagesOnly) {
      items = items.where((item) => item.type == MediaType.image).toList();
    } else if (_showVideosOnly) {
      items = items.where((item) => item.type == MediaType.video).toList();
    }

    // Apply sorting
    switch (_sortBy.toLowerCase()) {
      case 'size':
        items.sort((a, b) => _parseSize(b.size).compareTo(_parseSize(a.size)));
        break;
      case 'type':
        items.sort((a, b) => a.type.index.compareTo(b.type.index));
        break;
      case 'date':
      default:
        items.sort((a, b) => b.timestamp.compareTo(a.timestamp));
        break;
    }

    return items;
  }

  int _parseSize(String sizeStr) {
    // Convert size string like "2.4 MB" to bytes for comparison
    final parts = sizeStr.split(' ');
    if (parts.length != 2) return 0;

    final value = double.tryParse(parts[0]) ?? 0;
    final unit = parts[1];

    switch (unit) {
      case 'KB':
        return (value * 1024).round();
      case 'MB':
        return (value * 1024 * 1024).round();
      case 'GB':
        return (value * 1024 * 1024 * 1024).round();
      default:
        return value.round();
    }
  }

  void _handleSortOption(String option) {
    setState(() {
      _sortBy = option;
    });
  }

  void _viewMedia(MediaItem item) {
    // TODO: Implement full-screen media viewer
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (context) => MediaViewerScreen(mediaItem: item),
      ),
    );
  }

  void _createNewMedia() {
    // TODO: Implement media creation options
    showModalBottomSheet(
      context: context,
      builder: (context) => Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ListTile(
            leading: const Icon(Icons.camera_alt),
            title: const Text('Capture Photo'),
            onTap: () {
              Navigator.pop(context);
              // TODO: Navigate to photo capture
            },
          ),
          ListTile(
            leading: const Icon(Icons.videocam),
            title: const Text('Capture Video'),
            onTap: () {
              Navigator.pop(context);
              // TODO: Navigate to video capture
            },
          ),
          ListTile(
            leading: const Icon(Icons.photo_library),
            title: const Text('Choose from Library'),
            onTap: () {
              Navigator.pop(context);
              // TODO: Open media library
            },
          ),
        ],
      ),
    );
  }

  void _deleteSelected() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: const Text('Delete Media'),
          content: Text(
              'Are you sure you want to delete ${_selectedItems.length} item(s)?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
              },
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () {
                setState(() {
                  _mediaItems
                      .removeWhere((item) => _selectedItems.contains(item));
                  _selectedItems.clear();
                  _isSelectionMode = false;
                });
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('Media deleted successfully'),
                    backgroundColor: Colors.green,
                  ),
                );
              },
              style: TextButton.styleFrom(
                foregroundColor: Colors.red,
              ),
              child: const Text('Delete'),
            ),
          ],
        );
      },
    );
  }

  void _shareSelected() {
    // TODO: Implement sharing functionality
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Sharing functionality would be implemented here'),
      ),
    );
  }

  void _selectAll() {
    setState(() {
      _selectedItems = _getFilteredMediaItems().toList();
    });
  }

  String _formatDuration(Duration duration) {
    String twoDigits(int n) => n.toString().padLeft(2, "0");
    final twoDigitMinutes = twoDigits(duration.inMinutes.remainder(60));
    final twoDigitSeconds = twoDigits(duration.inSeconds.remainder(60));
    return "${twoDigits(duration.inHours)}:$twoDigitMinutes:$twoDigitSeconds";
  }
}

class MediaViewerScreen extends StatefulWidget {
  final MediaItem mediaItem;

  const MediaViewerScreen({super.key, required this.mediaItem});

  @override
  State<MediaViewerScreen> createState() => _MediaViewerScreenState();
}

class _MediaViewerScreenState extends State<MediaViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: () {
              // TODO: Implement share
            },
          ),
          IconButton(
            icon: const Icon(Icons.delete),
            onPressed: () {
              // TODO: Implement delete
            },
          ),
        ],
      ),
      body: InteractiveViewer(
        child: Center(
          child: widget.mediaItem.type == MediaType.image
              ? Image.network(
                  widget.mediaItem.url,
                  fit: BoxFit.contain,
                  loadingBuilder: (context, child, loadingProgress) {
                    if (loadingProgress == null) return child;
                    return const Center(
                      child: CircularProgressIndicator(),
                    );
                  },
                  errorBuilder: (context, error, stackTrace) {
                    return const Icon(
                      Icons.broken_image,
                      size: 60,
                      color: Colors.grey,
                    );
                  },
                )
              : Stack(
                  alignment: Alignment.center,
                  children: [
                    Image.network(
                      widget.mediaItem.url,
                      fit: BoxFit.contain,
                      loadingBuilder: (context, child, loadingProgress) {
                        if (loadingProgress == null) return child;
                        return const Center(
                          child: CircularProgressIndicator(),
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
                ),
        ),
      ),
    );
  }
}

enum MediaType { image, video }

class MediaItem {
  final String id;
  final String url;
  final MediaType type;
  final DateTime timestamp;
  final String size;
  final Duration? duration; // Only for videos

  MediaItem({
    required this.id,
    required this.url,
    required this.type,
    required this.timestamp,
    required this.size,
    this.duration,
  });
}
