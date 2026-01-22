// Community Post View Screen
// FR-STR1.26 - Community Post View Screen
import 'package:flutter/material.dart';

class StreamSphereCommunityPostViewScreen extends StatefulWidget {
  const StreamSphereCommunityPostViewScreen({super.key});

  @override
  State<StreamSphereCommunityPostViewScreen> createState() =>
      _StreamSphereCommunityPostViewScreenState();
}

class _StreamSphereCommunityPostViewScreenState
    extends State<StreamSphereCommunityPostViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Community Post')),
      body: const Center(
        child: Text('StreamSphere Community Post View Screen'),
      ),
    );
  }
}
