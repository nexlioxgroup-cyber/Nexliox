// Create Post Screen
// FR-PRO1.12 - Create Post Screen
import 'package:flutter/material.dart';

class ProLinkCreatePostScreen extends StatefulWidget {
  const ProLinkCreatePostScreen({super.key});

  @override
  State<ProLinkCreatePostScreen> createState() =>
      _ProLinkCreatePostScreenState();
}

class _ProLinkCreatePostScreenState extends State<ProLinkCreatePostScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Post'),
        actions: [
          TextButton(
            onPressed: () {
              // Post the content
            },
            child: const Text('Post'),
          ),
        ],
      ),
      body: const Center(child: Text('ProLink Create Post Screen')),
    );
  }
}
