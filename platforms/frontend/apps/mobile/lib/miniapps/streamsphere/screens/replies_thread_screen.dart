// Replies Thread Screen
// FR-STR1.25 - Replies Thread Screen
import 'package:flutter/material.dart';

class StreamSphereRepliesThreadScreen extends StatefulWidget {
  const StreamSphereRepliesThreadScreen({super.key});

  @override
  State<StreamSphereRepliesThreadScreen> createState() =>
      _StreamSphereRepliesThreadScreenState();
}

class _StreamSphereRepliesThreadScreenState
    extends State<StreamSphereRepliesThreadScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Replies')),
      body: const Center(child: Text('StreamSphere Replies Thread Screen')),
    );
  }
}
