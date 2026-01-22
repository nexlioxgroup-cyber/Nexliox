// Watch Later Screen
// FR-STR1.6 - Watch Later Screen
import 'package:flutter/material.dart';

class StreamSphereWatchLaterScreen extends StatefulWidget {
  const StreamSphereWatchLaterScreen({super.key});

  @override
  State<StreamSphereWatchLaterScreen> createState() =>
      _StreamSphereWatchLaterScreenState();
}

class _StreamSphereWatchLaterScreenState
    extends State<StreamSphereWatchLaterScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Watch Later')),
      body: const Center(child: Text('StreamSphere Watch Later Screen')),
    );
  }
}
