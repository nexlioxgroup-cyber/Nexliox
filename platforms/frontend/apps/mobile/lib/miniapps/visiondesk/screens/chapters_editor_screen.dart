// Chapters Editor Screen
// FR-VIS1.18 - Chapters Editor
import 'package:flutter/material.dart';

class VisionDeskChaptersEditorScreen extends StatefulWidget {
  final String videoId;
  final Duration videoDuration;

  const VisionDeskChaptersEditorScreen({
    super.key,
    required this.videoId,
    this.videoDuration = const Duration(hours: 1),
  });

  @override
  State<VisionDeskChaptersEditorScreen> createState() =>
      _VisionDeskChaptersEditorScreenState();
}

class _VisionDeskChaptersEditorScreenState
    extends State<VisionDeskChaptersEditorScreen> {
  final List<Chapter> _chapters = [];
  bool _enableChapters = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Chapters Editor'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Enable chapters toggle
            SwitchListTile(
              title: const Text('Enable Chapters'),
              value: _enableChapters,
              onChanged: (value) {
                setState(() {
                  _enableChapters = value;
                });
              },
            ),
            const SizedBox(height: 16),

            if (_enableChapters) ...[
              // Chapters info
              Container(
                padding: const EdgeInsets.all(16.0),
                decoration: BoxDecoration(
                  color: Colors.blue[50],
                  border: Border.all(color: Colors.blue),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'About Chapters',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'Chapters help viewers navigate your video. Add time-stamped titles that appear below your video.',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Add chapter button
              ElevatedButton.icon(
                onPressed: _addChapter,
                icon: const Icon(Icons.add),
                label: const Text('Add Chapter'),
              ),
              const SizedBox(height: 16),

              // Chapters list
              const Text(
                'Video Chapters',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              _buildChaptersList(),
              const SizedBox(height: 16),
            ],

            // Preview section
            const Text(
              'Preview',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Container(
              height: 200,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(8),
                color: Colors.black,
              ),
              child: Stack(
                children: [
                  // Video placeholder
                  const Center(
                    child: Icon(
                      Icons.play_circle,
                      size: 60,
                      color: Colors.white,
                    ),
                  ),

                  // Chapters overlay (if enabled and chapters exist)
                  if (_enableChapters && _chapters.isNotEmpty)
                    Positioned(
                      bottom: 0,
                      left: 0,
                      right: 0,
                      child: Container(
                        height: 100,
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.9),
                          borderRadius: const BorderRadius.vertical(
                            top: Radius.circular(8),
                          ),
                        ),
                        child: ListView.builder(
                          itemCount: _chapters.length,
                          itemBuilder: (context, index) {
                            final chapter = _chapters[index];
                            return Padding(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8.0, vertical: 2.0),
                              child: Row(
                                children: [
                                  Text(
                                    _formatTime(chapter.startTime),
                                    style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      color: Colors.blue,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      chapter.title,
                                      style: const TextStyle(
                                        fontSize: 12,
                                      ),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              ),
                            );
                          },
                        ),
                      ),
                    ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // Save button
            ElevatedButton(
              onPressed: _saveChapters,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child:
                  const Text('Save Chapters', style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildChaptersList() {
    if (_chapters.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          border: Border.all(color: Colors.grey),
          borderRadius: BorderRadius.circular(8),
        ),
        child: const Text(
          'No chapters added. Add chapters to help viewers navigate your video.',
          style: TextStyle(color: Colors.grey),
          textAlign: TextAlign.center,
        ),
      );
    }

    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey),
        borderRadius: BorderRadius.circular(8),
      ),
      child: ReorderableListView(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        onReorder: (int oldIndex, int newIndex) {
          setState(() {
            if (oldIndex < newIndex) {
              newIndex -= 1;
            }
            final item = _chapters.removeAt(oldIndex);
            _chapters.insert(newIndex, item);
          });
        },
        children: [
          for (int index = 0; index < _chapters.length; index++)
            Card(
              key: ValueKey(index),
              margin:
                  const EdgeInsets.symmetric(vertical: 4.0, horizontal: 8.0),
              child: ListTile(
                leading: Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: Colors.blue,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Center(
                    child: Text(
                      (index + 1).toString(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
                title: Text(_chapters[index].title),
                subtitle: Text(_formatTime(_chapters[index].startTime)),
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    IconButton(
                      icon: const Icon(Icons.edit),
                      onPressed: () {
                        _editChapter(index);
                      },
                    ),
                    IconButton(
                      icon: const Icon(Icons.delete),
                      onPressed: () {
                        setState(() {
                          _chapters.removeAt(index);
                        });
                      },
                    ),
                  ],
                ),
                onTap: () {
                  _editChapter(index);
                },
              ),
            ),
        ],
      ),
    );
  }

  void _addChapter() {
    _showChapterDialog();
  }

  void _editChapter(int index) {
    _showChapterDialog(isEdit: true, chapterIndex: index);
  }

  void _showChapterDialog({bool isEdit = false, int? chapterIndex}) {
    String chapterTitle = isEdit ? _chapters[chapterIndex!].title : '';
    Duration startTime =
        isEdit ? _chapters[chapterIndex!].startTime : Duration.zero;
    String timeInput = isEdit
        ? _formatTimeForInput(_chapters[chapterIndex!].startTime)
        : '00:00:00';

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          title: Text(isEdit ? 'Edit Chapter' : 'Add Chapter'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Chapter Title',
                  border: OutlineInputBorder(),
                ),
                initialValue: chapterTitle,
                onChanged: (value) {
                  chapterTitle = value;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                decoration: const InputDecoration(
                  labelText: 'Start Time (HH:MM:SS)',
                  border: OutlineInputBorder(),
                ),
                initialValue: timeInput,
                onChanged: (value) {
                  timeInput = value;
                  // Validate and parse time
                  startTime = _parseTimeInput(value);
                },
              ),
              const SizedBox(height: 8),
              Text(
                'Video Duration: ${_formatTime(widget.videoDuration)}',
                style: TextStyle(color: Colors.grey[600]),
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
                if (chapterTitle.isNotEmpty) {
                  startTime = _parseTimeInput(timeInput);

                  // Validate that start time is within video duration
                  if (startTime > widget.videoDuration) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content:
                            Text('Start time cannot exceed video duration'),
                        backgroundColor: Colors.red,
                      ),
                    );
                    return;
                  }

                  setState(() {
                    if (isEdit) {
                      _chapters[chapterIndex!] = Chapter(
                        title: chapterTitle,
                        startTime: startTime,
                      );
                    } else {
                      // Insert at appropriate position based on time
                      int insertIndex = 0;
                      for (int i = 0; i < _chapters.length; i++) {
                        if (_chapters[i].startTime > startTime) {
                          insertIndex = i;
                          break;
                        }
                        insertIndex = i + 1;
                      }
                      _chapters.insert(
                          insertIndex,
                          Chapter(
                            title: chapterTitle,
                            startTime: startTime,
                          ));
                    }
                  });
                  Navigator.of(context).pop();
                }
              },
              child: Text(isEdit ? 'Update' : 'Add'),
            ),
          ],
        );
      },
    );
  }

  Duration _parseTimeInput(String timeStr) {
    try {
      List<String> parts = timeStr.split(':');
      if (parts.length == 3) {
        int hours = int.parse(parts[0]);
        int minutes = int.parse(parts[1]);
        int seconds = int.parse(parts[2]);
        return Duration(hours: hours, minutes: minutes, seconds: seconds);
      }
    } catch (e) {
      // If parsing fails, return zero duration
      return Duration.zero;
    }
    return Duration.zero;
  }

  String _formatTimeForInput(Duration duration) {
    String hours = duration.inHours.toString().padLeft(2, '0');
    String minutes = (duration.inMinutes % 60).toString().padLeft(2, '0');
    String seconds = (duration.inSeconds % 60).toString().padLeft(2, '0');
    return '$hours:$minutes:$seconds';
  }

  String _formatTime(Duration duration) {
    String hours = duration.inHours > 0 ? '${duration.inHours}:' : '';
    String minutes = (duration.inMinutes % 60).toString().padLeft(2, '0');
    String seconds = (duration.inSeconds % 60).toString().padLeft(2, '0');
    return '${hours.isNotEmpty ? hours : ''}$minutes:$seconds';
  }

  void _saveChapters() {
    // TODO: Implement saving chapters settings
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Chapters saved successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}

class Chapter {
  String title;
  Duration startTime;

  Chapter({
    required this.title,
    required this.startTime,
  });
}
