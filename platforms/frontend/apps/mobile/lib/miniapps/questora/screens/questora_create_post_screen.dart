import 'package:flutter/material.dart';

class QuestoraCreatePostScreen extends StatelessWidget {
  const QuestoraCreatePostScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Post'),
        centerTitle: true,
        actions: [
          TextButton(
            onPressed: () {
              // Post creation logic
            },
            child: const Text(
              'Post',
              style: TextStyle(
                color: Colors.blue,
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
                hintText: 'Ask a question or share something...',
                border: InputBorder.none,
                hintStyle: TextStyle(
                  fontSize: 18,
                ),
              ),
              maxLines: 8,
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
                    icon: const Icon(Icons.poll),
                    tooltip: 'Add Poll',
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
