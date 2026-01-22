// Video Details Editor Screen
// FR-VIS1.12 - Video Details Editor
import 'package:flutter/material.dart';

// ignore_for_file: deprecated_member_use

class VisionDeskVideoDetailsEditorScreen extends StatefulWidget {
  final String videoId;
  final String initialTitle;
  final String initialDescription;
  final String initialCategory;
  final bool initialIsPublic;
  final bool initialAllowComments;
  final String initialThumbnailUrl;

  const VisionDeskVideoDetailsEditorScreen({
    super.key,
    required this.videoId,
    required this.initialTitle,
    required this.initialDescription,
    required this.initialCategory,
    required this.initialIsPublic,
    required this.initialAllowComments,
    required this.initialThumbnailUrl,
  });

  @override
  State<VisionDeskVideoDetailsEditorScreen> createState() =>
      _VisionDeskVideoDetailsEditorScreenState();
}

class _VisionDeskVideoDetailsEditorScreenState
    extends State<VisionDeskVideoDetailsEditorScreen> {
  late TextEditingController _titleController;
  late TextEditingController _descriptionController;
  String _category = '';
  bool _isPublic = true;
  bool _allowComments = true;
  bool _allowEmbedding = true;
  bool _allowRating = true;
  // ignore: unused_field
  String _tags = '';
  String _thumbnailUrl = '';
  // ignore: unused_field
  final DateTime _publishDate = DateTime.now();
  bool _isScheduled = false;
  DateTime _scheduleDate = DateTime.now().add(const Duration(days: 1));

  @override
  void initState() {
    super.initState();
    _titleController = TextEditingController(text: widget.initialTitle);
    _descriptionController =
        TextEditingController(text: widget.initialDescription);
    _category = widget.initialCategory;
    _isPublic = widget.initialIsPublic;
    _allowComments = widget.initialAllowComments;
    _thumbnailUrl = widget.initialThumbnailUrl;
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Edit Video Details'),
        actions: [
          TextButton(
            onPressed: _saveChanges,
            child: const Text('Save'),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: ListView(
          children: [
            // Video thumbnail
            Container(
              width: double.infinity,
              height: 200,
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(8),
              ),
              child: _thumbnailUrl.isEmpty
                  ? Icon(
                      Icons.videocam,
                      size: 60,
                      color: Colors.grey[400],
                    )
                  : Image.network(
                      _thumbnailUrl,
                      fit: BoxFit.cover,
                    ),
            ),
            const SizedBox(height: 16),

            // Title
            TextFormField(
              controller: _titleController,
              decoration: const InputDecoration(
                labelText: 'Title',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),

            // Description
            TextFormField(
              controller: _descriptionController,
              maxLines: 5,
              decoration: const InputDecoration(
                labelText: 'Description',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 16),

            // Category
            DropdownButtonFormField<String>(
              initialValue: _category,
              decoration: const InputDecoration(
                labelText: 'Category',
                border: OutlineInputBorder(),
              ),
              items: const [
                DropdownMenuItem(value: 'Education', child: Text('Education')),
                DropdownMenuItem(
                    value: 'Entertainment', child: Text('Entertainment')),
                DropdownMenuItem(value: 'Music', child: Text('Music')),
                DropdownMenuItem(value: 'Sports', child: Text('Sports')),
                DropdownMenuItem(
                    value: 'Technology', child: Text('Technology')),
                DropdownMenuItem(value: 'Gaming', child: Text('Gaming')),
                DropdownMenuItem(value: 'News', child: Text('News')),
              ],
              onChanged: (value) {
                setState(() {
                  _category = value!;
                });
              },
            ),
            const SizedBox(height: 16),

            // Tags
            TextFormField(
              decoration: const InputDecoration(
                labelText: 'Tags',
                border: OutlineInputBorder(),
                hintText: 'Add tags separated by commas',
              ),
              onChanged: (value) {
                _tags = value;
              },
            ),
            const SizedBox(height: 16),

            // Visibility
            const Text(
              'Visibility',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            RadioListTile<bool>(
              title: const Text('Public'),
              value: true,
              groupValue: _isPublic,
              onChanged: (value) {
                setState(() {
                  _isPublic = value!;
                });
              },
            ),
            RadioListTile<bool>(
              title: const Text('Private'),
              value: false,
              groupValue: _isPublic,
              onChanged: (value) {
                setState(() {
                  _isPublic = value!;
                });
              },
            ),
            const SizedBox(height: 16),

            // Permissions
            SwitchListTile(
              title: const Text('Allow Comments'),
              value: _allowComments,
              onChanged: (value) {
                setState(() {
                  _allowComments = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Allow Embedding'),
              value: _allowEmbedding,
              onChanged: (value) {
                setState(() {
                  _allowEmbedding = value;
                });
              },
            ),
            SwitchListTile(
              title: const Text('Allow Rating'),
              value: _allowRating,
              onChanged: (value) {
                setState(() {
                  _allowRating = value;
                });
              },
            ),
            const SizedBox(height: 16),

            // Publish options
            const Text(
              'Publish Options',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            SwitchListTile(
              title: const Text('Schedule Publication'),
              value: _isScheduled,
              onChanged: (value) {
                setState(() {
                  _isScheduled = value;
                });
              },
            ),
            if (_isScheduled)
              Padding(
                padding: const EdgeInsets.only(left: 16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Schedule Date:'),
                    TextButton(
                      onPressed: _selectScheduleDate,
                      child: Text(_formatDate(_scheduleDate)),
                    ),
                  ],
                ),
              ),
            const SizedBox(height: 16),

            // Save button
            ElevatedButton(
              onPressed: _saveChanges,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: const Text('Save Changes', style: TextStyle(fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  void _selectScheduleDate() async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: _scheduleDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (!mounted) return;
    if (picked != null) {
      TimeOfDay? timePicked = await showTimePicker(
        context: context,
        initialTime: TimeOfDay.fromDateTime(_scheduleDate),
      );
      if (!mounted) return;
      if (timePicked != null) {
        setState(() {
          _scheduleDate = DateTime(
            picked.year,
            picked.month,
            picked.day,
            timePicked.hour,
            timePicked.minute,
          );
        });
      }
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour}:${date.minute.toString().padLeft(2, '0')}';
  }

  void _saveChanges() {
    // TODO: Implement saving changes to backend
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Video details updated successfully!'),
        backgroundColor: Colors.green,
      ),
    );
    Navigator.of(context).pop();
  }
}
