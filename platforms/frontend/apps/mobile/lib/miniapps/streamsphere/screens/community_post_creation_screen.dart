// Community Post Creation Screen
// FR-STR1.27 - Community Post Creation Screen
import 'package:flutter/material.dart';

class StreamSphereCommunityPostCreationScreen extends StatefulWidget {
  const StreamSphereCommunityPostCreationScreen({super.key});

  @override
  State<StreamSphereCommunityPostCreationScreen> createState() =>
      _StreamSphereCommunityPostCreationScreenState();
}

class _StreamSphereCommunityPostCreationScreenState
    extends State<StreamSphereCommunityPostCreationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Create Post'),
        actions: [
          TextButton(
            onPressed: () {
              // Post the community post
            },
            child: const Text('Post'),
          ),
        ],
      ),
      body: const Center(
        child: Text('StreamSphere Community Post Creation Screen'),
      ),
    );
  }
}
