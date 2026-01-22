import 'package:flutter/material.dart';

class QuestoraArticleEditorScreen extends StatelessWidget {
  const QuestoraArticleEditorScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Article Editor'),
        centerTitle: true,
        actions: [
          TextButton(
            onPressed: () {
              // Save article logic
            },
            child: const Text(
              'Publish',
              style: TextStyle(
                color: Colors.green,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const TextField(
              decoration: InputDecoration(
                hintText: 'Article Title',
                border: InputBorder.none,
                hintStyle: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
              ),
              maxLines: 2,
            ),
            const SizedBox(height: 16),
            TextField(
              decoration: InputDecoration(
                hintText: 'Subtitle or description...',
                border: InputBorder.none,
                hintStyle: TextStyle(
                  fontSize: 16,
                  color: Colors.grey[600],
                ),
              ),
              maxLines: 2,
            ),
            const SizedBox(height: 16),
            const Expanded(
              child: TextField(
                decoration: InputDecoration(
                  hintText: 'Write your article content here...',
                  border: InputBorder.none,
                  hintStyle: TextStyle(
                    fontSize: 16,
                  ),
                ),
                maxLines: null,
              ),
            ),
            const Divider(),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8.0),
              child: Row(
                children: [
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.image),
                    tooltip: 'Add Image',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.videocam),
                    tooltip: 'Add Video',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.format_bold),
                    tooltip: 'Bold',
                  ),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.format_italic),
                    tooltip: 'Italic',
                  ),
                  const Spacer(),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.emoji_emotions),
                    tooltip: 'Add Emoji',
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
