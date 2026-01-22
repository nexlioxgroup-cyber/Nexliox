// Comments Section (Full View) Screen
// FR-STR1.24 - Comments Section (Full View) Screen
import 'package:flutter/material.dart';

class StreamSphereCommentsSectionScreen extends StatefulWidget {
  const StreamSphereCommentsSectionScreen({super.key});

  @override
  State<StreamSphereCommentsSectionScreen> createState() =>
      _StreamSphereCommentsSectionScreenState();
}

class _StreamSphereCommentsSectionScreenState
    extends State<StreamSphereCommentsSectionScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Comments')),
      body: const Center(
        child: Text('StreamSphere Comments Section (Full View) Screen'),
      ),
    );
  }
}
