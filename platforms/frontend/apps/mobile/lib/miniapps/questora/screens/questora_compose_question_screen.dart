// Questora Compose Question Screen
// FR-PX1 - Questora Compose Question Screen
import 'package:flutter/material.dart';

class QuestoraComposeQuestionScreen extends StatefulWidget {
  const QuestoraComposeQuestionScreen({super.key});

  @override
  State<QuestoraComposeQuestionScreen> createState() =>
      _QuestoraComposeQuestionScreenState();
}

class _QuestoraComposeQuestionScreenState
    extends State<QuestoraComposeQuestionScreen> {
  final TextEditingController _titleController = TextEditingController();
  final TextEditingController _contentController = TextEditingController();
  final List<String> _selectedTopics = [];
  bool _isPosting = false;

  @override
  void dispose() {
    _titleController.dispose();
    _contentController.dispose();
    super.dispose();
  }

  Future<void> _postQuestion() async {
    if (_titleController.text.isEmpty || _contentController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill in all required fields')),
      );
      return;
    }

    setState(() {
      _isPosting = true;
    });

    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));

      if (!mounted) return;
      // Show success message
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Question posted successfully!')),
      );

      // Navigate back to home
      Navigator.pop(context);
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Error posting question: \$e')),
      );
    } finally {
      setState(() {
        _isPosting = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Ask Question'),
        actions: [
          TextButton(
            onPressed: _isPosting ? null : _postQuestion,
            child: _isPosting
                ? const CircularProgressIndicator()
                : const Text('Post',
                    style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            TextField(
              controller: _titleController,
              decoration: const InputDecoration(
                hintText: 'Question title',
                border: InputBorder.none,
                hintStyle: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              ),
              style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              maxLines: null,
              keyboardType: TextInputType.text,
              textCapitalization: TextCapitalization.sentences,
            ),
            const Divider(),
            const SizedBox(height: 8),
            Expanded(
              child: TextField(
                controller: _contentController,
                decoration: const InputDecoration(
                  hintText: 'Question details',
                  border: InputBorder.none,
                  hintStyle: TextStyle(fontSize: 16),
                ),
                style: const TextStyle(fontSize: 16),
                maxLines: null,
                keyboardType: TextInputType.multiline,
                textCapitalization: TextCapitalization.sentences,
              ),
            ),
            const SizedBox(height: 16),
            // Topics section
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  const Icon(Icons.tag, size: 16),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Wrap(
                      spacing: 8.0,
                      children: [
                        ..._selectedTopics
                            .map((topic) => Chip(
                                  label: Text(topic),
                                  deleteIcon: const Icon(Icons.close, size: 16),
                                  onDeleted: () {
                                    setState(() {
                                      _selectedTopics.remove(topic);
                                    });
                                  },
                                ))
                            ,
                        if (_selectedTopics.length < 5)
                          GestureDetector(
                            onTap: _showTopicSelection,
                            child: const Chip(
                              label: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(Icons.add, size: 16),
                                  SizedBox(width: 4),
                                  Text('Add topic'),
                                ],
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showTopicSelection() {
    showDialog(
      context: context,
      builder: (context) {
        final allTopics = [
          'Technology',
          'Programming',
          'Artificial Intelligence',
          'Career Advice',
          'Science',
          'Health',
          'Education',
          'Business',
          'Finance',
          'Travel',
        ];

        final availableTopics = allTopics
            .where((topic) => !_selectedTopics.contains(topic))
            .toList();

        return AlertDialog(
          title: const Text('Select Topics'),
          content: SizedBox(
            width: double.maxFinite,
            child: ListView.builder(
              shrinkWrap: true,
              itemCount: availableTopics.length,
              itemBuilder: (context, index) {
                final topic = availableTopics[index];
                return ListTile(
                  title: Text(topic),
                  onTap: () {
                    setState(() {
                      _selectedTopics.add(topic);
                    });
                    Navigator.pop(context);
                  },
                );
              },
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
          ],
        );
      },
    );
  }
}
