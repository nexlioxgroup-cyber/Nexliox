// Comments Moderation Screen
// FR-STR1.41 - Comments Moderation Screen
import 'package:flutter/material.dart';

class StreamSphereCommentsModerationScreen extends StatefulWidget {
  const StreamSphereCommentsModerationScreen({super.key});

  @override
  State<StreamSphereCommentsModerationScreen> createState() =>
      _StreamSphereCommentsModerationScreenState();
}

class _StreamSphereCommentsModerationScreenState
    extends State<StreamSphereCommentsModerationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Comments Moderation')),
      body: const Center(
        child: Text('StreamSphere Comments Moderation Screen'),
      ),
    );
  }
}
